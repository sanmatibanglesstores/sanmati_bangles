import api from './api';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  getOrders: async (params = {}) => {
    const { data } = await api.get('/admin/orders', { params });
    return data.data;
  },
  updateOrderStatus: async (orderId, payload) => {
    const { data } = await api.put(`/admin/orders/${orderId}/status`, payload);
    return data.data.order;
  },
  markCodCollected: async (orderId) => {
    const { data } = await api.put(`/admin/orders/${orderId}/cod-collected`);
    return data.data.order;
  },
  getCustomers: async (params = {}) => {
    const query = typeof params === 'string' ? { search: params } : params;
    const { data } = await api.get('/admin/customers', { params: query });
    return data.data.customers;
  },
  getSettings: async () => {
    const { data } = await api.get('/settings');
    return data.data.settings;
  },
  updateSettings: async (payload) => {
    const { data } = await api.put('/settings', payload);
    return data.data.settings;
  },
};
