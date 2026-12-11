import { createContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const CartContext = createContext(null);

const GUEST_CART_KEY = 'avani_guest_cart';

const getGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, settings } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const normalizeServerCart = (cart) => {
    if (!cart?.items) return [];
    return cart.items.map((item) => {
      const product = item.product;
      const variant = item.variantId && product?.variants
        ? product.variants.find((v) => v._id === item.variantId)
        : null;
      const basePrice = variant?.price ?? product?.price ?? 0;
      const discountPrice = variant?.discountPrice ?? product?.discountPrice;
      const unitPrice =
        discountPrice !== null && discountPrice !== undefined && discountPrice < basePrice
          ? discountPrice
          : basePrice;

      return {
        _id: item._id,
        productId: product?._id,
        slug: product?.slug,
        name: product?.name,
        image: product?.images?.[0]?.url || '',
        material: product?.material || 'Gota Chandi',
        variantId: item.variantId || null,
        variantLabel: item.variantLabel || variant?.label || '',
        unitPrice,
        originalPrice: basePrice,
        stock: variant?.stock ?? product?.stock ?? 0,
        quantity: item.quantity,
      };
    });
  };

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems(getGuestCart());
      return;
    }

    setLoading(true);
    try {
      const guestItems = getGuestCart();
      if (guestItems.length > 0) {
        const merged = await orderService.mergeCart(
          guestItems.map((g) => ({
            productId: g.productId,
            variantId: g.variantId,
            variantLabel: g.variantLabel,
            quantity: g.quantity,
          }))
        );
        localStorage.removeItem(GUEST_CART_KEY);
        setItems(normalizeServerCart(merged));
      } else {
        const cart = await orderService.getCart();
        setItems(normalizeServerCart(cart));
      }
    } catch (error) {
      console.error('Cart load error:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product, variant = null, quantity = 1) => {
    const variantId = variant?._id || null;
    const variantLabel = variant?.label || '';
    const basePrice = variant?.price ?? product.price;
    const discountPrice = variant?.discountPrice ?? product.discountPrice;
    const unitPrice =
      discountPrice !== null && discountPrice !== undefined && discountPrice < basePrice
        ? discountPrice
        : basePrice;
    const availableStock = variant?.stock ?? product.stock ?? 0;

    if (availableStock <= 0) {
      toast.error('This item is currently out of stock');
      return false;
    }

    if (!isAuthenticated) {
      const current = getGuestCart();
      const idx = current.findIndex(
        (i) => i.productId === product._id && (i.variantId || null) === variantId
      );
      if (idx >= 0) {
        const nextQty = current[idx].quantity + quantity;
        if (nextQty > availableStock) {
          toast.error(`Only ${availableStock} left in stock`);
          return false;
        }
        current[idx].quantity = nextQty;
      } else {
        current.push({
          _id: `${product._id}_${variantId || 'base'}`,
          productId: product._id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0]?.url || '',
          material: product.material || 'Gota Chandi',
          variantId,
          variantLabel,
          unitPrice,
          originalPrice: basePrice,
          stock: availableStock,
          quantity,
        });
      }
      saveGuestCart(current);
      setItems([...current]);
      toast.success('Added to cart');
      return true;
    }

    try {
      const cart = await orderService.addToCart({
        productId: product._id,
        variantId,
        quantity,
      });
      setItems(normalizeServerCart(cart));
      toast.success('Added to cart');
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    if (!isAuthenticated) {
      const current = getGuestCart().map((i) =>
        i._id === itemId ? { ...i, quantity: Math.min(i.stock || 50, quantity) } : i
      );
      saveGuestCart(current);
      setItems(current);
      return;
    }

    try {
      const cart = await orderService.updateCartItem(itemId, quantity);
      setItems(normalizeServerCart(cart));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const removeItem = async (itemId) => {
    if (!isAuthenticated) {
      const current = getGuestCart().filter((i) => i._id !== itemId);
      saveGuestCart(current);
      setItems(current);
      toast.success('Removed from cart');
      return;
    }

    try {
      const cart = await orderService.removeCartItem(itemId);
      setItems(normalizeServerCart(cart));
      toast.success('Removed from cart');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setItems([]);
      return;
    }
    try {
      await orderService.clearCart();
      setItems([]);
    } catch {
      setItems([]);
    }
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingCharge =
    subtotal === 0
      ? 0
      : settings.freeShippingAbove > 0 && subtotal >= settings.freeShippingAbove
        ? 0
        : settings.shippingCharge ?? 60;
  const total = subtotal + shippingCharge;

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        itemCount,
        subtotal,
        shippingCharge,
        total,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
