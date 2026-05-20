// frontend/src/services/authApi.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const authApi = axios.create({
  baseURL: `${API_BASE_URL}/api/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to every request
authApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth methods
export const authAPI = {
  register: (data) => authApi.post('/register', data),
  login: (data) => authApi.post('/login', data),
  getCurrentUser: () => authApi.get('/me'),
  forgotPassword: (email) => authApi.post('/forgot-password', { email }),
  resetPassword: (token, data) => authApi.post(`/reset-password/${token}`, data),
  updateProfile: (data) => authApi.put('/profile', data),
  getCurrentUser: () => authApi.get('/me'),

  getProfile: () => authApi.get('/profile'),
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('careerCopilotProfile');
  },
  isAuthenticated: () => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');
    console.log('isAuthenticated check - token:', !!token, 'user:', !!user);
    return !!(token && user);
  },
};

export default authApi;