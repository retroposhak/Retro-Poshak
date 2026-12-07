import api from './api';

// ✅ Simple in-memory cache to prevent re-fetching on every mount
let cachedProducts = null;

export const productService = {
  async list(params = {}) {
    // If we have no filters and cache exists, return cache immediately
    const isDefaultQuery = Object.keys(params).length === 1 && params.limit >= 50;
    if (isDefaultQuery && cachedProducts) {
      return cachedProducts;
    }

    const { data } = await api.get('/products', { params });
    
    // Save to cache if it's the main homepage list
    if (isDefaultQuery) {
      cachedProducts = data;
    }
    
    return data;
  },
  async get(slugOrId) {
    const { data } = await api.get(`/products/${slugOrId}`);
    return data;
  },
  async categories() {
    const { data } = await api.get('/products/categories');
    return data.categories;
  },
};