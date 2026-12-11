const express = require('express');
const {
  getCart,
  addToCart,
  mergeCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');
const { addToCartValidator, updateCartValidator } = require('../validators/cartValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', addToCartValidator, validate, addToCart);
router.post('/merge', mergeCart);
router.put('/:itemId', updateCartValidator, validate, updateCartItem);
router.delete('/:itemId', removeCartItem);
router.delete('/', clearCart);

module.exports = router;
