import api from './api';

export const productService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data.data;
  },
  getOne: async (idOrSlug) => {
    const { data } = await api.get(`/products/${idOrSlug}`);
    return data.data;
  },
  create: async (formData) => {
    const { data } = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.product;
  },
  update: async (id, formData) => {
    const { data } = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.product;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};
