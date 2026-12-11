const Order = require('../models/Order');

/**
 * Generates a readable sequential order number like AJ-2026-0001.
 */
const generateOrderNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `AJ-${year}-`;

  const lastOrder = await Order.findOne({
    orderNumber: { $regex: `^${prefix}` },
  })
    .sort({ createdAt: -1 })
    .select('orderNumber')
    .lean();

  let nextSeq = 1;
  if (lastOrder?.orderNumber) {
    const parts = lastOrder.orderNumber.split('-');
    const lastNum = parseInt(parts[2], 10);
    if (!Number.isNaN(lastNum)) {
      nextSeq = lastNum + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
};

module.exports = generateOrderNumber;
