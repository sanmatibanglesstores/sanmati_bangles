const express = require('express');
const { placeOrder, getMyOrders, getOrderById } = require('../controllers/orderController');
const { placeOrderValidator } = require('../validators/orderValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', placeOrderValidator, validate, placeOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

module.exports = router;
