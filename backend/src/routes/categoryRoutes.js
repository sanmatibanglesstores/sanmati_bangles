const express = require('express');
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { categoryValidator } = require('../validators/categoryValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

router.post(
  '/',
  protect,
  adminOnly,
  upload.single('image'),
  categoryValidator,
  validate,
  createCategory
);
router.put(
  '/:id',
  protect,
  adminOnly,
  upload.single('image'),
  categoryValidator,
  validate,
  updateCategory
);
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;
