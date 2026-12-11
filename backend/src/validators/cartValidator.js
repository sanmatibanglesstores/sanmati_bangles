const { body } = require('express-validator');

const addToCartValidator = [
  body('productId').notEmpty().isMongoId().withMessage('Valid product ID is required'),
  body('variantId').optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage('Invalid variant ID'),
  body('quantity').optional().isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50'),
];

const updateCartValidator = [
  body('quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50'),
];

module.exports = { addToCartValidator, updateCartValidator };
