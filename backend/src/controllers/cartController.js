const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');

const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug images price discountPrice stock variants material isActive',
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  // Filter out deleted/inactive products
  const validItems = cart.items.filter((i) => i.product && i.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  return cart;
};

/**
 * @desc    Get current user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  return apiResponse(res, 200, 'Cart fetched', { cart });
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res) => {
  const { productId, variantId = null, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found or unavailable.');
  }

  let variantLabel = '';
  let availableStock = product.stock;

  if (variantId && product.variants?.length) {
    const variant = product.variants.id(variantId);
    if (!variant) {
      res.status(400);
      throw new Error('Selected variant does not exist.');
    }
    variantLabel = variant.label;
    if (variant.stock !== undefined && variant.stock !== null) {
      availableStock = variant.stock;
    }
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === productId &&
      (item.variantId ? item.variantId.toString() : null) === (variantId || null)
  );

  const newQty = (existingItem ? existingItem.quantity : 0) + Number(quantity);
  if (newQty > availableStock) {
    res.status(400);
    throw new Error(`Only ${availableStock} left in stock.`);
  }

  if (existingItem) {
    existingItem.quantity = newQty;
  } else {
    cart.items.push({
      product: productId,
      variantId: variantId || null,
      variantLabel,
      quantity: Number(quantity),
    });
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);
  return apiResponse(res, 200, 'Added to cart', { cart: populated });
});

/**
 * @desc    Merge guest cart items into user cart on login
 * @route   POST /api/cart/merge
 * @access  Private
 */
const mergeCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const guestItem of items) {
    if (!guestItem.productId) continue;
    const product = await Product.findById(guestItem.productId);
    if (!product || !product.isActive) continue;

    const variantId = guestItem.variantId || null;
    const variant = variantId ? product.variants?.id(variantId) : null;
    const availableStock =
      variant?.stock !== undefined && variant?.stock !== null ? variant.stock : product.stock;

    if (availableStock <= 0) continue;

    const existing = cart.items.find(
      (i) =>
        i.product.toString() === guestItem.productId &&
        (i.variantId ? i.variantId.toString() : null) === variantId
    );

    const qty = Math.min(availableStock, Math.max(1, Number(guestItem.quantity) || 1));
    if (existing) {
      existing.quantity = Math.min(availableStock, existing.quantity + qty);
    } else {
      cart.items.push({
        product: guestItem.productId,
        variantId,
        variantLabel: variant?.label || guestItem.variantLabel || '',
        quantity: qty,
      });
    }
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);
  return apiResponse(res, 200, 'Cart merged', { cart: populated });
});

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/:itemId
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart?.items.id(req.params.itemId);

  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }

  const product = await Product.findById(item.product);
  if (!product) {
    res.status(404);
    throw new Error('Product no longer exists');
  }

  const variant = item.variantId ? product.variants?.id(item.variantId) : null;
  const availableStock =
    variant?.stock !== undefined && variant?.stock !== null ? variant.stock : product.stock;

  if (Number(quantity) > availableStock) {
    res.status(400);
    throw new Error(`Only ${availableStock} left in stock.`);
  }

  item.quantity = Number(quantity);
  await cart.save();

  const populated = await getPopulatedCart(req.user._id);
  return apiResponse(res, 200, 'Cart updated', { cart: populated });
});

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/:itemId
 * @access  Private
 */
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart?.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }

  item.deleteOne();
  await cart.save();

  const populated = await getPopulatedCart(req.user._id);
  return apiResponse(res, 200, 'Item removed from cart', { cart: populated });
});

/**
 * @desc    Clear user cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
  return apiResponse(res, 200, 'Cart cleared', { cart: { items: [] } });
});

module.exports = {
  getCart,
  addToCart,
  mergeCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
