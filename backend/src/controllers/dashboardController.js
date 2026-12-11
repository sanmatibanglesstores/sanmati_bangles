const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');

/**
 * @desc    Get admin dashboard summary metrics
 * @route   GET /api/admin/dashboard
 * @access  Admin
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay()); // Sunday start
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const [
    todaysOrdersCount,
    weekOrdersCount,
    monthOrdersCount,
    yearOrdersCount,
    pendingOrdersCount,
    revenueAgg,
    codPendingAgg,
    lowStockProducts,
    recentOrders,
    totalCustomers,
  ] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    Order.countDocuments({ createdAt: { $gte: startOfWeek } }),
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Order.countDocuments({ createdAt: { $gte: startOfYear } }),
    Order.countDocuments({ orderStatus: 'Pending' }),
    Order.aggregate([
      {
        $match: {
          $or: [
            { paymentStatus: { $in: ['Collected on Delivery', 'Paid'] } },
            { orderStatus: { $nin: ['Cancelled', 'Returned'] } },
          ],
        },
      },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      {
        $match: {
          paymentMethod: 'COD',
          paymentStatus: 'Pending',
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      { $group: { _id: null, codPendingAmount: { $sum: '$total' } } },
    ]),
    Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name slug stock price images material')
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Order.find()
      .populate('user', 'name phone')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    User.countDocuments({ role: 'user' }),
  ]);

  return apiResponse(res, 200, 'Dashboard stats fetched', {
    stats: {
      todaysOrders: todaysOrdersCount,
      weekOrders: weekOrdersCount,
      monthOrders: monthOrdersCount,
      yearOrders: yearOrdersCount,
      pendingOrders: pendingOrdersCount,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      codPendingAmount: codPendingAgg[0]?.codPendingAmount || 0,
      totalCustomers,
    },
    lowStockProducts,
    recentOrders,
  });
});

/**
 * @desc    Get customers list with filters (place, added time, total spend, COD remaining)
 * @route   GET /api/admin/customers
 * @access  Admin
 */
const getCustomers = asyncHandler(async (req, res) => {
  const {
    search = '',
    state = '',
    city = '',
    joinedPeriod = 'all',
    codFilter = 'all',
    sort = 'newest',
  } = req.query;

  const userFilter = { role: 'user' };

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    userFilter.$or = [
      { name: regex },
      { phone: regex },
      { email: regex },
      { 'addresses.city': regex },
      { 'addresses.state': regex },
    ];
  }

  if (joinedPeriod && joinedPeriod !== 'all') {
    const now = new Date();
    let since = null;
    if (joinedPeriod === 'today') {
      since = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (joinedPeriod === 'week') {
      since = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    } else if (joinedPeriod === 'month') {
      since = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (joinedPeriod === 'year') {
      since = new Date(now.getFullYear(), 0, 1);
    }
    if (since) {
      userFilter.createdAt = { $gte: since };
    }
  }

  const users = await User.find(userFilter).select('-password').sort({ createdAt: -1 }).lean();

  const orderStats = await Order.aggregate([
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [
              {
                $or: [
                  { $in: ['$paymentStatus', ['Collected on Delivery', 'Paid']] },
                  { $not: [{ $in: ['$orderStatus', ['Cancelled', 'Returned']] }] },
                ],
              },
              '$total',
              0,
            ],
          },
        },
        codRemaining: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$paymentMethod', 'COD'] },
                  { $eq: ['$paymentStatus', 'Pending'] },
                  { $not: [{ $in: ['$orderStatus', ['Cancelled', 'Returned']] }] },
                ],
              },
              '$total',
              0,
            ],
          },
        },
        lastOrderAt: { $max: '$createdAt' },
        latestCity: { $first: '$shippingAddress.city' },
        latestState: { $first: '$shippingAddress.state' },
      },
    },
  ]);

  const statsMap = new Map();
  orderStats.forEach((s) => {
    if (s._id) {
      statsMap.set(s._id.toString(), s);
    }
  });

  let customers = users.map((u) => {
    const stat = statsMap.get(u._id.toString());
    const defaultAddr = u.addresses?.find((a) => a.isDefault) || u.addresses?.[0];
    const placeCity = defaultAddr?.city || stat?.latestCity || '';
    const placeState = defaultAddr?.state || stat?.latestState || '';

    return {
      ...u,
      orderCount: stat?.orderCount || 0,
      totalSpent: stat?.totalSpent || 0,
      codRemaining: stat?.codRemaining || 0,
      lastOrderAt: stat?.lastOrderAt || null,
      placeCity,
      placeState,
    };
  });

  if (state.trim()) {
    const stLower = state.trim().toLowerCase();
    customers = customers.filter((c) => (c.placeState || '').toLowerCase() === stLower);
  }
  if (city.trim()) {
    const cityLower = city.trim().toLowerCase();
    customers = customers.filter((c) => (c.placeCity || '').toLowerCase().includes(cityLower));
  }
  if (codFilter === 'has_cod_remaining') {
    customers = customers.filter((c) => c.codRemaining > 0);
  } else if (codFilter === 'no_cod_remaining') {
    customers = customers.filter((c) => c.codRemaining === 0);
  }

  const sorters = {
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    spend_desc: (a, b) => b.totalSpent - a.totalSpent,
    spend_asc: (a, b) => a.totalSpent - b.totalSpent,
    cod_desc: (a, b) => b.codRemaining - a.codRemaining,
    orders_desc: (a, b) => b.orderCount - a.orderCount,
  };
  if (sorters[sort]) {
    customers.sort(sorters[sort]);
  }

  return apiResponse(res, 200, 'Customers fetched', { customers });
});

module.exports = { getDashboardStats, getCustomers };
