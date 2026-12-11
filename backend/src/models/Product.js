const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true }, // e.g., "2.4", "2.6", "Red / Pair"
    type: { type: String, trim: true, default: 'size' }, // size | color | pack
    price: { type: Number, min: 0 }, // optional override
    discountPrice: { type: Number, min: 0 }, // optional override
    stock: { type: Number, min: 0 }, // optional per-variant stock
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        originalUrl: { type: String, default: '' },
        isBackgroundRemoved: { type: Boolean, default: false },
      },
    ],
    material: {
      type: String,
      default: 'Gota Chandi',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      min: [0, 'Discount price cannot be negative'],
      default: null,
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    variants: [variantSchema],
    tags: [{ type: String, trim: true }],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text', material: 'text' });

module.exports = mongoose.model('Product', productSchema);
