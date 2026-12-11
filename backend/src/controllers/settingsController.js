const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');
const { getOrCreateSettings } = require('../services/orderService');

/**
 * @desc    Get public shop & shipping/payment settings
 * @route   GET /api/settings
 * @access  Public
 */
const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  return apiResponse(res, 200, 'Settings fetched', { settings });
});

/**
 * @desc    Update shop settings
 * @route   PUT /api/settings
 * @access  Admin
 */
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();

  const updatableFields = [
    'shopName',
    'tagline',
    'phones',
    'whatsappNumber',
    'address',
    'shippingCharge',
    'freeShippingAbove',
    'codEnabled',
    'upiEnabled',
    'minCodOrderAmount',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  });

  await settings.save();
  return apiResponse(res, 200, 'Settings updated successfully', { settings });
});

module.exports = { getSettings, updateSettings };
