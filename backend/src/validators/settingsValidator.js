const { body } = require('express-validator');

const settingsValidator = [
  body('shopName').optional().trim().notEmpty().withMessage('Shop name cannot be empty'),
  body('whatsappNumber').optional().trim().notEmpty().withMessage('WhatsApp number cannot be empty'),
  body('shippingCharge').optional().isFloat({ min: 0 }).withMessage('Shipping charge must be >= 0'),
  body('freeShippingAbove')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Free shipping threshold must be >= 0'),
  body('minCodOrderAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum COD order amount must be >= 0'),
];

module.exports = { settingsValidator };
