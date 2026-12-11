const express = require('express');
const {
  getProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { productValidator } = require('../validators/productValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProductBySlugOrId);

router.post(
  '/',
  protect,
  adminOnly,
  upload.array('images', 8),
  productValidator,
  validate,
  createProduct
);
router.put(
  '/:id',
  protect,
  adminOnly,
  upload.array('images', 8),
  productValidator,
  validate,
  updateProduct
);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
