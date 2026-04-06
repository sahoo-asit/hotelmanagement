import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  customerLogin: (data) => api.post('/auth/customer-login', data),
  me: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Users
export const usersAPI = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Hotels
export const hotelsAPI = {
  get: () => api.get('/hotels/current'),
  update: (data) => api.put('/hotels/current', data),
  updateUPI: (data) => api.put('/hotels/upi', data),
  getFeatureFlags: () => api.get('/hotels/features'),
  updateFeatureFlags: (data) => api.put('/hotels/features', data),
};

// Rooms
export const roomsAPI = {
  getAll: () => api.get('/rooms'),
  getAvailable: () => api.get('/rooms/available'),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

// Room Types
export const roomTypesAPI = {
  getAll: () => api.get('/room-types'),
  create: (data) => api.post('/room-types', data),
  update: (id, data) => api.put(`/room-types/${id}`, data),
  delete: (id) => api.delete(`/room-types/${id}`),
};

// Bookings
export const bookingsAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getOne: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  checkIn: (id, data) => api.post(`/bookings/${id}/check-in`, data),
  checkOut: (id) => api.post(`/bookings/${id}/check-out`),
  cancel: (id) => api.post(`/bookings/${id}/cancel`),
  addService: (id, data) => api.post(`/bookings/${id}/services`, data),
};

// Guests
export const guestsAPI = {
  getAll: () => api.get('/guests'),
  getOne: (id) => api.get(`/guests/${id}`),
  create: (data) => api.post('/guests', data),
  search: (phone) => api.get(`/guests/search?phone=${phone}`),
};

// Payments
export const paymentsAPI = {
  create: (data) => api.post('/payments', data),
  getByBooking: (bookingId) => api.get(`/payments/booking/${bookingId}`),
  generateQR: (data) => api.post('/payments/generate-qr', data),
  markPaid: (id) => api.put(`/payments/${id}/mark-paid`),
};

// Services
export const servicesAPI = {
  getAll: () => api.get('/services'),
  create: (data) => api.post('/services', data),
};

// Expenses
export const expensesAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  create: (data) => api.post('/expenses', data),
};

// Analytics
export const analyticsAPI = {
  dashboard: () => api.get('/analytics/dashboard'),
  revenue: (params) => api.get('/analytics/revenue', { params }),
  occupancy: (params) => api.get('/analytics/occupancy', { params }),
};

// Upload
export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// WhatsApp
export const whatsappAPI = {
  sendInvoice: (bookingId) => api.post(`/whatsapp/send-invoice/${bookingId}`),
};

// Public
export const publicAPI = {
  getRooms: (hotelSlug) => api.get(`/public/${hotelSlug}/rooms`),
  createBooking: (hotelSlug, data) => api.post(`/public/${hotelSlug}/book`, data),
};
