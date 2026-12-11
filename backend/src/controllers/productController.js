const slugify = require('slugify');
const Product = require('../models/Product');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');

const buildUniqueSlug = async (name, excludeId = null) => {
  const baseSlug = slugify(name, { lower: true, strict: true });
  let slug = baseSlug;
  let counter = 1;
  while (true) {
    const existing = await Product.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    });
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

const parseJsonField = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
};

/**
 * @desc    Get products with filtering, search, sorting & pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    subCategory,
    search,
    minPrice,
    maxPrice,
    sort = 'newest',
    featured,
    includeInactive,
  } = req.query;

  const filter = {};
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  // Category & sub-category filtering (supports slug or ObjectId)
  if (subCategory) {
    const subCatDoc = subCategory.match(/^[0-9a-fA-F]{24}$/)
      ? await Category.findById(subCategory).lean()
      : await Category.findOne({ slug: subCategory }).lean();
    if (subCatDoc) {
      filter.category = subCatDoc._id;
    } else {
      return apiResponse(res, 200, 'Products fetched', {
        products: [],
        pagination: { total: 0, page: 1, pages: 0, limit: Number(limit) },
      });
    }
  } else if (category) {
    const catDoc = category.match(/^[0-9a-fA-F]{24}$/)
      ? await Category.findById(category).lean()
      : await Category.findOne({ slug: category }).lean();
    if (catDoc) {
      const subCats = await Category.find({ parentCategory: catDoc._id }).select('_id').lean();
      const catIds = [catDoc._id, ...subCats.map((s) => s._id)];
      filter.category = { $in: catIds };
    } else {
      return apiResponse(res, 200, 'Products fetched', {
        products: [],
        pagination: { total: 0, page: 1, pages: 0, limit: Number(limit) },
      });
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { material: regex }, { tags: regex }];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
  };
  const sortBy = sortOptions[sort] || sortOptions.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate({
        path: 'category',
        select: 'name slug backgroundColor parentCategory',
        populate: { path: 'parentCategory', select: 'name slug backgroundColor' },
      })
      .sort(sortBy)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return apiResponse(res, 200, 'Products fetched successfully', {
    products,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

/**
 * @desc    Get single product by slug or ID
 * @route   GET /api/products/:idOrSlug
 * @access  Public
 */
const getProductBySlugOrId = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };

  const product = await Product.findOne(query)
    .populate({
      path: 'category',
      select: 'name slug backgroundColor parentCategory',
      populate: { path: 'parentCategory', select: 'name slug backgroundColor' },
    })
    .lean();

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const related = await Product.find({
    category: product.category?._id || product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate({ path: 'category', select: 'name slug backgroundColor' })
    .limit(4)
    .lean();

  return apiResponse(res, 200, 'Product fetched', { product, related });
});

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    category,
    material,
    price,
    discountPrice,
    stock,
    variants,
    tags,
    isFeatured,
    isActive,
    existingImages,
    newImagesMeta,
  } = req.body;

  const slug = await buildUniqueSlug(name);

  let images = parseJsonField(existingImages, []);
  const parsedMeta = parseJsonField(newImagesMeta, []);
  if (req.files && req.files.length > 0) {
    const uploaded = await Promise.all(
      req.files.map(async (file, idx) => {
        const resImg = await uploadBufferToCloudinary(file.buffer, 'avani-jewellers/products');
        const meta = parsedMeta[idx] || {};
        return {
          ...resImg,
          originalUrl: meta.originalUrl || '',
          isBackgroundRemoved: Boolean(meta.isBackgroundRemoved),
        };
      })
    );
    images = [...images, ...uploaded];
  }

  const parsedVariants = parseJsonField(variants, []);
  const parsedTags = Array.isArray(tags)
    ? tags
    : typeof tags === 'string'
      ? tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  const product = await Product.create({
    name,
    slug,
    description,
    category,
    images,
    material: material || 'Gota Chandi',
    price: Number(price),
    discountPrice:
      discountPrice !== undefined && discountPrice !== '' && discountPrice !== null
        ? Number(discountPrice)
        : null,
    stock: Number(stock || 0),
    variants: parsedVariants,
    tags: parsedTags,
    isFeatured: isFeatured === 'true' || isFeatured === true,
    isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
  });

  return apiResponse(res, 201, 'Product created successfully', { product });
});

/**
 * @desc    Update an existing product
 * @route   PUT /api/products/:id
 * @access  Admin
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const {
    name,
    description,
    category,
    material,
    price,
    discountPrice,
    stock,
    variants,
    tags,
    isFeatured,
    isActive,
    existingImages,
    newImagesMeta,
  } = req.body;

  if (name && name !== product.name) {
    product.name = name;
    product.slug = await buildUniqueSlug(name, product._id);
  }
  if (description !== undefined) product.description = description;
  if (category !== undefined) product.category = category;
  if (material !== undefined) product.material = material;
  if (price !== undefined) product.price = Number(price);
  if (discountPrice !== undefined) {
    product.discountPrice =
      discountPrice !== '' && discountPrice !== null ? Number(discountPrice) : null;
  }
  if (stock !== undefined) product.stock = Number(stock);
  if (variants !== undefined) product.variants = parseJsonField(variants, []);
  if (tags !== undefined) {
    product.tags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
        ? tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
  }
  if (isFeatured !== undefined) {
    product.isFeatured = isFeatured === 'true' || isFeatured === true;
  }
  if (isActive !== undefined) {
    product.isActive = isActive === 'true' || isActive === true;
  }

  let updatedImages = existingImages !== undefined ? parseJsonField(existingImages, []) : product.images;
  const parsedMeta = parseJsonField(newImagesMeta, []);
  if (req.files && req.files.length > 0) {
    const uploaded = await Promise.all(
      req.files.map(async (file, idx) => {
        const resImg = await uploadBufferToCloudinary(file.buffer, 'avani-jewellers/products');
        const meta = parsedMeta[idx] || {};
        return {
          ...resImg,
          originalUrl: meta.originalUrl || '',
          isBackgroundRemoved: Boolean(meta.isBackgroundRemoved),
        };
      })
    );
    updatedImages = [...updatedImages, ...uploaded];
  }
  product.images = updatedImages;

  await product.save();
  return apiResponse(res, 200, 'Product updated successfully', { product });
});

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Admin
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (product.images?.length) {
    await Promise.all(product.images.map((img) => deleteFromCloudinary(img.publicId)));
  }

  await product.deleteOne();
  return apiResponse(res, 200, 'Product deleted successfully');
});

module.exports = {
  getProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
};
