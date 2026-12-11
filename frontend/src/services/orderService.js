import api from './api';

export const orderService = {
  getCart: async () => {
    const { data } = await api.get('/cart');
    return data.data.cart;
  },
  addToCart: async (payload) => {
    const { data } = await api.post('/cart', payload);
    return data.data.cart;
  },
  mergeCart: async (items) => {
    const { data } = await api.post('/cart/merge', { items });
    return data.data.cart;
  },
  updateCartItem: async (itemId, quantity) => {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    return data.data.cart;
  },
  removeCartItem: async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    return data.data.cart;
  },
  clearCart: async () => {
    const { data } = await api.delete('/cart');
    return data.data.cart;
  },
  placeOrder: async (payload) => {
    const { data } = await api.post('/orders', payload);
    return data.data.order;
  },
  getMyOrders: async (params = {}) => {
    const { data } = await api.get('/orders/my-orders', { params });
    return data.data;
  },
  getOrderById: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data.data.order;
  },
  getSettings: async () => {
    const { data } = await api.get('/settings');
    return data.data.settings;
  },
};
