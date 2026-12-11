const { body } = require('express-validator');

const placeOrderValidator = [
  body('shippingAddress.name').trim().notEmpty().withMessage('Recipient name is required'),
  body('shippingAddress.phone')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Valid 10-digit mobile number is required'),
  body('shippingAddress.alternatePhone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Alternate phone must be a valid 10-digit mobile number'),
  body('shippingAddress.house').trim().notEmpty().withMessage('House / Flat no. is required'),
  body('shippingAddress.street').trim().notEmpty().withMessage('Street / Area is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
  body('shippingAddress.pincode')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Valid 6-digit pincode is required'),
  body('paymentMethod').optional().isIn(['COD', 'UPI']).withMessage('Invalid payment method'),
];

const updateOrderStatusValidator = [
  body('orderStatus')
    .optional()
    .isIn(['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Returned'])
    .withMessage('Invalid order status'),
  body('courierName').optional().trim(),
  body('trackingNumber').optional().trim(),
  body('note').optional().trim(),
  body('adminNote').optional().trim(),
];

module.exports = { placeOrderValidator, updateOrderStatusValidator };
