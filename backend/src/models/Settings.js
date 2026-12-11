const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      default: 'Avani Jewellers & Sanmati Bangle Stores',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Wholesale & retail sellers of guaranteed jewellery and bangles',
      trim: true,
    },
    phones: {
      type: [String],
      default: ['9424565963', '9407120329'],
    },
    whatsappNumber: {
      type: String,
      default: '919424565963',
      trim: true,
    },
    address: {
      type: String,
      default: '75, Shubham Palace, Indore (M.P.)',
      trim: true,
    },
    shippingCharge: {
      type: Number,
      default: 60,
      min: 0,
    },
    freeShippingAbove: {
      type: Number,
      default: 999,
      min: 0,
    },
    codEnabled: {
      type: Boolean,
      default: true,
    },
    upiEnabled: {
      type: Boolean,
      default: false,
    },
    minCodOrderAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
