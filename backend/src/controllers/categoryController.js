const slugify = require('slugify');
const Category = require('../models/Category');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');

const buildUniqueSlug = async (name, excludeId = null) => {
  const baseSlug = slugify(name, { lower: true, strict: true });
  let slug = baseSlug;
  let counter = 1;
  // Ensure slug uniqueness
  while (true) {
    const existing = await Category.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    });
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

/**
 * @desc    Get all categories (supports ?includeInactive=true for admin)
 * @route   GET /api/categories
 * @access  Public
 */
const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter)
    .populate('parentCategory', 'name slug')
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  return apiResponse(res, 200, 'Categories fetched successfully', { categories });
});

/**
 * @desc    Get category by slug (with sub-categories)
 * @route   GET /api/categories/:slug
 * @access  Public
 */
const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true })
    .populate('parentCategory', 'name slug')
    .lean();

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const subCategories = await Category.find({
    parentCategory: category._id,
    isActive: true,
  })
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  return apiResponse(res, 200, 'Category fetched', { category, subCategories });
});

/**
 * @desc    Create a category
 * @route   POST /api/categories
 * @access  Admin
 */
const createCategory = asyncHandler(async (req, res) => {
  const { name, parentCategory, sortOrder, isActive, imageUrl, backgroundColor } = req.body;
  const slug = await buildUniqueSlug(name);

  let image = { url: imageUrl || '', publicId: '' };
  if (req.file) {
    image = await uploadBufferToCloudinary(req.file.buffer, 'avani-jewellers/categories');
  }

  const category = await Category.create({
    name,
    slug,
    parentCategory: parentCategory || null,
    backgroundColor: backgroundColor || '#FAF5EF',
    sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
    isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
    image,
  });

  return apiResponse(res, 201, 'Category created successfully', { category });
});

/**
 * @desc    Update a category
 * @route   PUT /api/categories/:id
 * @access  Admin
 */
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const { name, parentCategory, sortOrder, isActive, imageUrl, backgroundColor } = req.body;

  if (name && name !== category.name) {
    category.name = name;
    category.slug = await buildUniqueSlug(name, category._id);
  }
  if (parentCategory !== undefined) {
    category.parentCategory = parentCategory || null;
  }
  if (backgroundColor !== undefined) {
    category.backgroundColor = backgroundColor || '#FAF5EF';
  }
  if (sortOrder !== undefined) {
    category.sortOrder = Number(sortOrder);
  }
  if (isActive !== undefined) {
    category.isActive = isActive === 'true' || isActive === true;
  }

  if (req.file) {
    if (category.image?.publicId) {
      await deleteFromCloudinary(category.image.publicId);
    }
    category.image = await uploadBufferToCloudinary(req.file.buffer, 'avani-jewellers/categories');
  } else if (imageUrl !== undefined) {
    category.image = { url: imageUrl, publicId: category.image?.publicId || '' };
  }

  await category.save();
  return apiResponse(res, 200, 'Category updated successfully', { category });
});

/**
 * @desc    Delete a category
 * @route   DELETE /api/categories/:id
 * @access  Admin
 */
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const hasSubCategories = await Category.exists({ parentCategory: category._id });
  if (hasSubCategories) {
    res.status(400);
    throw new Error('Cannot delete a category that has sub-categories. Remove sub-categories first.');
  }

  const hasProducts = await Product.exists({ category: category._id });
  if (hasProducts) {
    res.status(400);
    throw new Error('Cannot delete a category that has products. Reassign or delete those products first.');
  }

  if (category.image?.publicId) {
    await deleteFromCloudinary(category.image.publicId);
  }

  await category.deleteOne();
  return apiResponse(res, 200, 'Category deleted successfully');
});

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
