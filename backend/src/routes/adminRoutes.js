const express = require('express');
const { getDashboardStats, getCustomers } = require('../controllers/dashboardController');
const {
  getAllOrders,
  updateOrderStatus,
  markCodCollected,
} = require('../controllers/orderController');
const { updateOrderStatusValidator } = require('../validators/orderValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/customers', getCustomers);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatusValidator, validate, updateOrderStatus);
router.put('/orders/:id/cod-collected', markCodCollected);

module.exports = router;
