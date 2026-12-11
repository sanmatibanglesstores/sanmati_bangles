const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');
const orderService = require('../services/orderService');

/**
 * @desc    Place a new order (COD)
 * @route   POST /api/orders
 * @access  Private
 */
const placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = 'COD', items } = req.body;

  const order = await orderService.createOrder({
    userId: req.user._id,
    shippingAddress,
    paymentMethod,
    itemsOverride: items,
  });

  return apiResponse(res, 201, 'Order placed successfully!', { order });
});

/**
 * @desc    Get logged-in user's orders
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Order.countDocuments({ user: req.user._id }),
  ]);

  return apiResponse(res, 200, 'Orders fetched', {
    orders,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

/**
 * @desc    Get single order detail (owner or admin)
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name phone email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not have permission to view this order.');
  }

  return apiResponse(res, 200, 'Order fetched', { order });
});

/**
 * @desc    Admin: Get all orders with filters & pagination
 * @route   GET /api/admin/orders
 * @access  Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, status, state, search, startDate, endDate } = req.query;

  const filter = {};
  if (status && status !== 'All') {
    filter.orderStatus = status;
  }
  if (state) {
    filter['shippingAddress.state'] = new RegExp(`^${state}$`, 'i');
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.phone': regex },
      { 'shippingAddress.name': regex },
    ];
  }
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return apiResponse(res, 200, 'Orders fetched', {
    orders,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

/**
 * @desc    Admin: Update order status / courier info
 * @route   PUT /api/admin/orders/:id/status
 * @access  Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, courierName, trackingNumber, note, adminNote } = req.body;
  const order = await orderService.updateOrderStatus(req.params.id, {
    orderStatus,
    courierName,
    trackingNumber,
    note,
    adminNote,
  });

  return apiResponse(res, 200, 'Order status updated', { order });
});

/**
 * @desc    Admin: Mark COD payment as Collected on Delivery
 * @route   PUT /api/admin/orders/:id/cod-collected
 * @access  Admin
 */
const markCodCollected = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.paymentStatus = 'Collected on Delivery';
  order.statusHistory.push({
    status: order.orderStatus,
    note: 'COD cash payment marked as collected',
    date: new Date(),
  });

  await order.save();
  return apiResponse(res, 200, 'COD payment marked as collected', { order });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  markCodCollected,
};
