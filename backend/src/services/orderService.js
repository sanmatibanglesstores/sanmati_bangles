const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Settings = require('../models/Settings');
const generateOrderNumber = require('../utils/generateOrderNumber');
const { validatePaymentMethod } = require('./paymentService');

/**
 * Retrieves or initializes the singleton Settings document.
 */
const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

/**
 * Resolves effective price and available stock for a product + optional variant.
 */
const resolveItemPricingAndStock = (product, variantId) => {
  let variant = null;
  if (variantId && product.variants?.length) {
    variant = product.variants.id(variantId);
  }

  const basePrice = variant?.price !== undefined && variant?.price !== null ? variant.price : product.price;
  const discountPrice =
    variant?.discountPrice !== undefined && variant?.discountPrice !== null
      ? variant.discountPrice
      : product.discountPrice;

  const effectivePrice =
    discountPrice !== null && discountPrice !== undefined && discountPrice < basePrice
      ? discountPrice
      : basePrice;

  const availableStock =
    variant?.stock !== undefined && variant?.stock !== null ? variant.stock : product.stock;

  return {
    variant,
    effectivePrice,
    availableStock,
    variantLabel: variant?.label || '',
  };
};

/**
 * Deducts stock when an order is placed.
 */
const deductStockForItems = async (resolvedItems) => {
  for (const entry of resolvedItems) {
    const product = await Product.findById(entry.product._id);
    if (!product) continue;

    if (entry.variantId && product.variants?.length) {
      const variant = product.variants.id(entry.variantId);
      if (variant && variant.stock !== undefined && variant.stock !== null) {
        variant.stock = Math.max(0, variant.stock - entry.quantity);
      } else {
        product.stock = Math.max(0, product.stock - entry.quantity);
      }
    } else {
      product.stock = Math.max(0, product.stock - entry.quantity);
    }
    await product.save();
  }
};

/**
 * Restores stock when an order is Cancelled or Returned.
 */
const restoreStockForOrder = async (order) => {
  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    if (item.variantId && product.variants?.length) {
      const variant = product.variants.id(item.variantId);
      if (variant && variant.stock !== undefined && variant.stock !== null) {
        variant.stock += item.quantity;
      } else {
        product.stock += item.quantity;
      }
    } else {
      product.stock += item.quantity;
    }
    await product.save();
  }
};

/**
 * Places an order from either provided items or the user's Cart.
 */
const createOrder = async ({ userId, shippingAddress, paymentMethod, itemsOverride }) => {
  const settings = await getOrCreateSettings();

  let sourceItems = itemsOverride;
  if (!sourceItems || sourceItems.length === 0) {
    const cart = await Cart.findOne({ user: userId });
    if (!cart || cart.items.length === 0) {
      const err = new Error('Your cart is empty.');
      err.statusCode = 400;
      throw err;
    }
    sourceItems = cart.items.map((item) => ({
      product: item.product,
      variantId: item.variantId,
      quantity: item.quantity,
    }));
  }

  const resolvedItems = [];
  let subtotal = 0;

  for (const rawItem of sourceItems) {
    const product = await Product.findById(rawItem.product);
    if (!product || !product.isActive) {
      const err = new Error('One or more products in your cart are no longer available.');
      err.statusCode = 400;
      throw err;
    }

    const qty = Math.max(1, Number(rawItem.quantity) || 1);
    const { effectivePrice, availableStock, variantLabel } = resolveItemPricingAndStock(
      product,
      rawItem.variantId
    );

    if (availableStock < qty) {
      const err = new Error(
        `Insufficient stock for "${product.name}"${variantLabel ? ` (${variantLabel})` : ''}. Available: ${availableStock}`
      );
      err.statusCode = 400;
      throw err;
    }

    subtotal += effectivePrice * qty;
    resolvedItems.push({
      product,
      variantId: rawItem.variantId || null,
      variantLabel,
      quantity: qty,
      snapshot: {
        product: product._id,
        name: product.name,
        image: product.images?.[0]?.url || '',
        price: effectivePrice,
        variantId: rawItem.variantId || null,
        variantLabel,
        quantity: qty,
      },
    });
  }

  const shippingCharge =
    settings.freeShippingAbove > 0 && subtotal >= settings.freeShippingAbove
      ? 0
      : settings.shippingCharge;

  const total = subtotal + shippingCharge;
  const paymentCheck = validatePaymentMethod(paymentMethod, settings, total);
  const orderNumber = await generateOrderNumber();

  await deductStockForItems(resolvedItems);

  const order = await Order.create({
    orderNumber,
    user: userId,
    items: resolvedItems.map((r) => r.snapshot),
    shippingAddress,
    subtotal,
    shippingCharge,
    total,
    paymentMethod: paymentCheck.paymentMethod,
    paymentStatus: paymentCheck.initialPaymentStatus,
    orderStatus: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note: 'Order placed with Cash on Delivery',
        date: new Date(),
      },
    ],
  });

  // Clear user cart if order was placed from cart
  if (!itemsOverride || itemsOverride.length === 0) {
    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
  }

  return order;
};

const ALLOWED_STATUS_TRANSITIONS = Object.freeze({
  Pending: ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
  Confirmed: ['Packed', 'Shipped', 'Delivered', 'Cancelled'],
  Packed: ['Shipped', 'Delivered', 'Cancelled'],
  Shipped: ['Delivered', 'Returned'],
  Delivered: ['Returned'],
  Cancelled: [],
  Returned: [],
});

/**
 * Updates order status with strict ascending transition rules,
 * stock restoration on Cancel/Return, and courier info on Shipped.
 */
const updateOrderStatus = async (orderId, { orderStatus, courierName, trackingNumber, note, adminNote }) => {
  const order = await Order.findById(orderId);
  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }

  const previousStatus = order.orderStatus;
  const restorable = ['Cancelled', 'Returned'];

  if (orderStatus && orderStatus !== previousStatus) {
    const allowedNext = ALLOWED_STATUS_TRANSITIONS[previousStatus] || [];
    if (!allowedNext.includes(orderStatus)) {
      const err = new Error(
        `Cannot change order status from "${previousStatus}" to "${orderStatus}".`
      );
      err.statusCode = 400;
      throw err;
    }

    // Restore stock if transitioning into Cancelled or Returned from a non-restorable state
    if (restorable.includes(orderStatus) && !restorable.includes(previousStatus)) {
      await restoreStockForOrder(order);
    }

    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      note:
        note ||
        (orderStatus === 'Shipped' && courierName
          ? `Shipped via ${courierName}${trackingNumber ? ` (${trackingNumber})` : ''}`
          : `Status updated to ${orderStatus}`),
      date: new Date(),
    });
  }

  if (courierName !== undefined) order.courierName = courierName;
  if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
  if (adminNote !== undefined) order.adminNote = adminNote;

  await order.save();
  return order;
};

module.exports = {
  getOrCreateSettings,
  createOrder,
  updateOrderStatus,
  restoreStockForOrder,
};
