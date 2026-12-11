const { body } = require('express-validator');

const categoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 60 }),
  body('parentCategory')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid parent category ID'),
  body('sortOrder').optional().isInt({ min: 0 }).withMessage('Sort order must be a positive number'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
];

module.exports = { categoryValidator };
