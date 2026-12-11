import api from './api';

export const categoryService = {
  getAll: async (includeInactive = false) => {
    const { data } = await api.get('/categories', {
      params: includeInactive ? { includeInactive: true } : {},
    });
    return data.data.categories;
  },
  getBySlug: async (slug) => {
    const { data } = await api.get(`/categories/${slug}`);
    return data.data;
  },
  create: async (formData) => {
    const { data } = await api.post('/categories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.category;
  },
  update: async (id, formData) => {
    const { data } = await api.put(`/categories/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.category;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },
};
