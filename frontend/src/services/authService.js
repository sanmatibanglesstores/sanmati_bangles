import api from './api';

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/users/profile', payload);
    return data.data;
  },
  addAddress: async (payload) => {
    const { data } = await api.post('/users/addresses', payload);
    return data.data;
  },
  updateAddress: async (addressId, payload) => {
    const { data } = await api.put(`/users/addresses/${addressId}`, payload);
    return data.data;
  },
  deleteAddress: async (addressId) => {
    const { data } = await api.delete(`/users/addresses/${addressId}`);
    return data.data;
  },
};
