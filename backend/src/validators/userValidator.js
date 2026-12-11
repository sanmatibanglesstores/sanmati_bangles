const { body } = require('express-validator');

const updateProfileValidator = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Invalid email address'),
];

const addressValidator = [
  body('name').trim().notEmpty().withMessage('Recipient name is required'),
  body('phone')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Valid 10-digit mobile number is required'),
  body('alternatePhone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Alternate phone must be a valid 10-digit mobile number'),
  body('house').trim().notEmpty().withMessage('House / Flat / Shop no. is required'),
  body('street').trim().notEmpty().withMessage('Street / Area / Colony is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('pincode')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Valid 6-digit pincode is required'),
];

module.exports = { updateProfileValidator, addressValidator };
