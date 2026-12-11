const slugify = require('slugify');
const connectDB = require('../config/db');
const env = require('../config/env');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Settings = require('../models/Settings');

const seedData = async () => {
  await connectDB();
  console.log('Seeding Avani Jewellers & Sanmati Bangle Stores database...');

  // 1. Seed Settings
  const existingSettings = await Settings.findOne();
  if (!existingSettings) {
    await Settings.create({
      shopName: 'Avani Jewellers & Sanmati Bangle Stores',
      tagline: 'Wholesale & retail sellers of guaranteed jewellery and bangles',
      phones: ['9424565963', '9407120329'],
      whatsappNumber: '919424565963',
      address: '75, Shubham Palace, Indore (M.P.)',
      shippingCharge: 60,
      freeShippingAbove: 999,
      codEnabled: true,
      upiEnabled: false,
      minCodOrderAmount: 0,
    });
    console.log('Settings initialized.');
  }

  // 2. Seed Admin User
  let admin = await User.findOne({ phone: env.adminSeed.phone });
  if (!admin) {
    admin = await User.create({
      name: env.adminSeed.name,
      phone: env.adminSeed.phone,
      email: env.adminSeed.email,
      password: env.adminSeed.password,
      role: 'admin',
    });
    console.log(`Admin user created (Phone: ${env.adminSeed.phone})`);
  } else {
    console.log('Admin user already exists.');
  }

  // 3. Seed Categories (main + sub-categories for Chudi / Bangles)
  const mainCategories = [
    {
      name: 'Payal',
      sortOrder: 1,
      image: {
        url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Bichhiya',
      sortOrder: 2,
      image: {
        url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Chudi / Bangles',
      sortOrder: 3,
      image: {
        url: 'https://images.unsplash.com/photo-1610694955371-d4a3e0ce4b52?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Clutchers',
      sortOrder: 4,
      image: {
        url: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Bracelet',
      sortOrder: 5,
      image: {
        url: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Bindi',
      sortOrder: 6,
      image: {
        url: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Jhumki',
      sortOrder: 7,
      image: {
        url: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Necklace',
      sortOrder: 8,
      image: {
        url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Taaps',
      sortOrder: 9,
      image: {
        url: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Kaan Chain',
      sortOrder: 10,
      image: {
        url: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&q=80',
        publicId: '',
      },
    },
    {
      name: 'Anguthi',
      sortOrder: 11,
      image: {
        url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80',
        publicId: '',
      },
    },
  ];

  const categoryMap = {};
  for (const cat of mainCategories) {
    const slug = slugify(cat.name, { lower: true, strict: true });
    let doc = await Category.findOne({ slug });
    if (!doc && slug === 'necklace') {
      const legacyHaar = await Category.findOne({ slug: 'haar' });
      if (legacyHaar) {
        legacyHaar.name = 'Necklace';
        legacyHaar.slug = 'necklace';
        await legacyHaar.save();
        doc = legacyHaar;
      }
    }
    if (!doc) {
      doc = await Category.create({
        name: cat.name,
        slug,
        image: cat.image,
        sortOrder: cat.sortOrder,
        isActive: true,
      });
    }
    categoryMap[cat.name] = doc;
  }

  // Sub-categories under Chudi / Bangles
  const chudiParent = categoryMap['Chudi / Bangles'];
  const chudiSubCategories = [
    'Glass Bangles',
    'Metal Bangles',
    'Lac Bangles',
    'Kada',
    'Bridal Sets',
  ];

  for (let i = 0; i < chudiSubCategories.length; i += 1) {
    const subName = chudiSubCategories[i];
    const slug = slugify(subName, { lower: true, strict: true });
    let subDoc = await Category.findOne({ slug });
    if (!subDoc) {
      subDoc = await Category.create({
        name: subName,
        slug,
        parentCategory: chudiParent._id,
        sortOrder: i + 1,
        isActive: true,
        image: chudiParent.image,
      });
    }
    categoryMap[subName] = subDoc;
  }
  console.log('Categories and Chudi sub-categories seeded.');

  // 4. Seed Sample Gota Chandi Products if none exist
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const sampleProducts = [
      {
        name: 'Royal Ghungroo Gota Chandi Payal',
        category: categoryMap['Payal']._id,
        description:
          'Traditional handcrafted Gota Chandi payal adorned with delicate ghungroo bells and fine meenakari accents. Comfortable for daily wear and festive occasions.',
        material: 'Gota Chandi',
        price: 450,
        discountPrice: 380,
        stock: 25,
        isFeatured: true,
        tags: ['payal', 'anklet', 'ghungroo', 'gota chandi'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [
          { label: '10 inch (Standard)', type: 'size', stock: 15 },
          { label: '10.5 inch', type: 'size', stock: 10 },
        ],
      },
      {
        name: 'Marwari Bridal Lac & Gota Chandi Chudi Set',
        category: categoryMap['Bridal Sets']._id,
        description:
          'Complete bridal chuda set with intricate stonework, kundan borders, and long-lasting shine. Ideal for weddings, Karwa Chauth, and Teej.',
        material: 'Lac & Gota Chandi',
        price: 1250,
        discountPrice: 999,
        stock: 20,
        isFeatured: true,
        tags: ['bridal', 'chudi', 'bangles', 'wedding'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1610694955371-d4a3e0ce4b52?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [
          { label: '2.2', type: 'size', stock: 4 },
          { label: '2.4', type: 'size', stock: 8 },
          { label: '2.6', type: 'size', stock: 6 },
          { label: '2.8', type: 'size', stock: 2 },
        ],
      },
      {
        name: 'Kundan Floral Gota Chandi Jhumki',
        category: categoryMap['Jhumki']._id,
        description:
          'Lightweight Gota Chandi jhumki earrings featuring pearl drops and classic temple-inspired dome work.',
        material: 'Gota Chandi',
        price: 320,
        discountPrice: 260,
        stock: 30,
        isFeatured: true,
        tags: ['jhumki', 'earrings', 'pearl', 'gota chandi'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [
          { label: 'Silver Finish', type: 'color', stock: 18 },
          { label: 'Antique Oxidised', type: 'color', stock: 12 },
        ],
      },
      {
        name: 'Dulhan Gota Chandi Bichhiya (Set of 2 Pairs)',
        category: categoryMap['Bichhiya']._id,
        description:
          'Adjustable Gota Chandi bichhiya (toe rings) with smooth inner finish for all-day comfort and guaranteed shine.',
        material: 'Gota Chandi',
        price: 180,
        discountPrice: 140,
        stock: 40,
        isFeatured: true,
        tags: ['bichhiya', 'toe ring', 'bridal'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [
          { label: 'Adjustable (2 Pairs)', type: 'pack', stock: 40 },
        ],
      },
      {
        name: 'Maharani Meenakari Necklace Set with Jhumki',
        category: categoryMap['Necklace']._id,
        description:
          'Statement Gota Chandi necklace set crafted for festive and wedding celebrations. Includes matching jhumkis.',
        material: 'Gota Chandi',
        price: 1650,
        discountPrice: 1390,
        stock: 12,
        isFeatured: true,
        tags: ['necklace', 'bridal', 'festive'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [],
      },
      {
        name: 'Pacheli Kada Pair (Gota Chandi)',
        category: categoryMap['Kada']._id,
        description:
          'Traditional Rajasthani/Malwa style Pacheli kada pair with screw clasp and radiant stone work.',
        material: 'Gota Chandi',
        price: 680,
        discountPrice: 550,
        stock: 18,
        isFeatured: false,
        tags: ['kada', 'bangles', 'pacheli'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [
          { label: '2.4', type: 'size', stock: 6 },
          { label: '2.6', type: 'size', stock: 8 },
          { label: '2.8', type: 'size', stock: 4 },
        ],
      },
      {
        name: 'Pearl & Stone Designer Hair Clutcher',
        category: categoryMap['Clutchers']._id,
        description:
          'Strong-grip designer hair clutcher embellished with pearls and sparkling stones for parties and daily elegance.',
        material: 'Alloy & Pearl',
        price: 150,
        discountPrice: 110,
        stock: 45,
        isFeatured: false,
        tags: ['clutcher', 'hair accessory'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [],
      },
      {
        name: 'Velvet Stone Bridal Bindi Pack',
        category: categoryMap['Bindi']._id,
        description:
          'Assorted maroon & gold stone-studded bridal bindi card with skin-safe adhesive.',
        material: 'Velvet & Stone',
        price: 90,
        discountPrice: 70,
        stock: 60,
        isFeatured: false,
        tags: ['bindi', 'bridal', 'maroon'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&q=80',
            publicId: '',
          },
        ],
        variants: [
          { label: 'Maroon & Gold', type: 'color', stock: 35 },
          { label: 'Multi-Color Pack', type: 'color', stock: 25 },
        ],
      },
    ];

    for (const item of sampleProducts) {
      await Product.create({
        ...item,
        slug: slugify(item.name, { lower: true, strict: true }),
      });
    }
    console.log(`${sampleProducts.length} sample products seeded.`);
  } else {
    console.log('Products already exist, skipping sample product seed.');
  }

  console.log('Database seeding completed successfully.');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
