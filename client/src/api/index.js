import { axiosClient } from './axiosClient';

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload),
  login: (payload) => axiosClient.post('/auth/login', payload),
  refresh: () => axiosClient.post('/auth/refresh'),
  logout: () => axiosClient.post('/auth/logout'),
  forgotPassword: (email) => axiosClient.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => axiosClient.post(`/auth/reset-password/${token}`, { password }),
  getMe: () => axiosClient.get('/auth/me'),
  updateMe: (payload) => axiosClient.patch('/auth/me', payload),
  changePassword: (payload) => axiosClient.patch('/auth/me/password', payload),
  addAddress: (payload) => axiosClient.post('/auth/me/addresses', payload),
  updateAddress: (id, payload) => axiosClient.patch(`/auth/me/addresses/${id}`, payload),
  deleteAddress: (id) => axiosClient.delete(`/auth/me/addresses/${id}`),
};

export const catalogApi = {
  health: () => axiosClient.get('/health'),
  getPublicSettings: () => axiosClient.get('/settings/public'),
  getCategories: () => axiosClient.get('/categories'),
  getMenu: (params) => axiosClient.get('/menu', { params }),
  getMenuItem: (slug) => axiosClient.get(`/menu/${slug}`),
  search: (params, signal) => axiosClient.get('/search', { params, signal }),
  getActiveCoupons: () => axiosClient.get('/coupons/active'),
  getReviews: (foodItemId) => axiosClient.get(`/reviews/food/${foodItemId}`),
  createReview: (payload) => axiosClient.post('/reviews', payload),
};

export const cartApi = {
  get: (fulfillmentType = 'DELIVERY') =>
    axiosClient.get('/cart', { params: { fulfillmentType } }),
  addItem: (payload) => axiosClient.post('/cart/items', payload),
  updateItem: (foodItemId, payload) => axiosClient.patch(`/cart/items/${foodItemId}`, payload),
  removeItem: (foodItemId) => axiosClient.delete(`/cart/items/${foodItemId}`),
  clear: () => axiosClient.delete('/cart'),
  merge: (items) => axiosClient.post('/cart/merge', { items }),
  validateCoupon: (code, fulfillmentType) =>
    axiosClient.post('/coupons/validate', { code, fulfillmentType }),
};

export const orderApi = {
  create: (payload) => axiosClient.post('/orders', payload),
  getMyOrders: () => axiosClient.get('/orders/my'),
  getByNumber: (orderNumber) => axiosClient.get(`/orders/${orderNumber}`),
  cancel: (orderNumber, reason) =>
    axiosClient.patch(`/orders/${orderNumber}/cancel`, { reason }),
  reorder: (orderNumber) => axiosClient.post(`/orders/${orderNumber}/reorder`),
  verifyRazorpay: (payload) => axiosClient.post('/payments/razorpay/verify', payload),
};

export const reservationApi = {
  checkAvailability: (params) => axiosClient.get('/reservations/availability', { params }),
  create: (payload) => axiosClient.post('/reservations', payload),
  getMyReservations: () => axiosClient.get('/reservations/my'),
  cancel: (bookingNumber, reason) =>
    axiosClient.patch(`/reservations/${bookingNumber}/cancel`, { reason }),
};

export const adminApi = {
  getStats: () => axiosClient.get('/admin/dashboard/stats'),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return axiosClient.post('/admin/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // Orders
  listOrders: (params) => axiosClient.get('/admin/orders', { params }),
  updateOrderStatus: (id, payload) => axiosClient.patch(`/admin/orders/${id}/status`, payload),
  refundOrder: (id) => axiosClient.post(`/admin/orders/${id}/refund`),
  // Menu
  listMenu: () => axiosClient.get('/admin/food-items'),
  createMenuItem: (payload) => axiosClient.post('/admin/food-items', payload),
  updateMenuItem: (id, payload) => axiosClient.patch(`/admin/food-items/${id}`, payload),
  toggleAvailability: (id, isAvailable) =>
    axiosClient.patch(`/admin/food-items/${id}/availability`, { isAvailable }),
  deleteMenuItem: (id) => axiosClient.delete(`/admin/food-items/${id}`),
  // Reservations & Tables
  listReservations: (params) => axiosClient.get('/admin/reservations', { params }),
  updateReservationStatus: (id, payload) =>
    axiosClient.patch(`/admin/reservations/${id}/status`, payload),
  listTables: () => axiosClient.get('/admin/tables'),
  updateTable: (id, payload) => axiosClient.patch(`/admin/tables/${id}`, payload),
  // Coupons, Customers, Settings, Reports
  listCoupons: () => axiosClient.get('/admin/coupons'),
  updateCoupon: (id, payload) => axiosClient.patch(`/admin/coupons/${id}`, payload),
  listCustomers: () => axiosClient.get('/admin/customers'),
  toggleBlockCustomer: (id) => axiosClient.patch(`/admin/customers/${id}/block`),
  updateSettings: (payload) => axiosClient.patch('/admin/settings', payload),
  getSalesReport: (params) => axiosClient.get('/admin/reports/sales', { params }),
};
