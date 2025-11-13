import axios from 'axios';

// BaseURL is already set in AuthContext - don't override it
// This ensures consistent configuration across the app

// Restaurant APIs
export const restaurantAPI = {
  getAll: async (location = null) => {
    const params = location ? { location } : {};
    const response = await axios.get('/api/restaurants', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await axios.get(`/api/restaurants/${id}`);
    return response.data;
  },

  getMenu: async (id) => {
    const response = await axios.get(`/api/restaurants/${id}/menu`);
    return response.data;
  },

  create: async (data) => {
    const response = await axios.post('/api/restaurants', data);
    return response.data;
  }
};

// Order APIs
export const orderAPI = {
  getAll: async () => {
    const response = await axios.get('/api/orders');
    return response.data;
  },

  getById: async (id) => {
    const response = await axios.get(`/api/orders/${id}`);
    return response.data;
  },

  create: async (orderData) => {
    const response = await axios.post('/api/orders', orderData);
    return response.data;
  },

  cancel: async (id, reason) => {
    const response = await axios.put(`/api/orders/${id}/cancel`, { reason });
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await axios.put(`/api/orders/${id}/status`, { status });
    return response.data;
  }
};

// Payment APIs
export const paymentAPI = {
  getAll: async () => {
    const response = await axios.get('/api/payment-methods');
    return response.data;
  },

  add: async (paymentData) => {
    const response = await axios.post('/api/payment-methods', paymentData);
    return response.data;
  },

  update: async (id, paymentData) => {
    const response = await axios.put(`/api/payment-methods/${id}`, paymentData);
    return response.data;
  },

  delete: async (id) => {
    const response = await axios.delete(`/api/payment-methods/${id}`);
    return response.data;
  }
};

// Auth APIs (already handled in AuthContext)
export const authAPI = {
  login: async (credentials) => {
    const response = await axios.post('/api/auth/login', credentials);
    return response.data;
  },

  register: async (userData) => {
    const response = await axios.post('/api/auth/register', userData);
    return response.data;
  },

  getMe: async () => {
    const response = await axios.get('/api/auth/me');
    return response.data;
  }
};

export default axios;
