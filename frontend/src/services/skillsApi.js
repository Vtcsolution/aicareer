// frontend/src/services/skillsApi.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const skillsApi = axios.create({
  baseURL: `${API_BASE_URL}/api/careers`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
skillsApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    console.log('Auth token exists:', !!token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('Making request to:', config.url);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for debugging
skillsApi.interceptors.response.use(
  (response) => {
    console.log('Skills API response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Skills API error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export const skillsAPI = {
  getAllSkills: () => skillsApi.get('/skills'),
};

export default skillsApi;