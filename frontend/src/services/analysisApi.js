import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  console.log('Auth token:', token ? 'Present' : 'Missing');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API Response success:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.url, error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export const analysisAPI = {
  analyzeCV: (data) => {
    console.log('Calling analyzeCV with data:', data);
    return api.post('/api/analysis/analyze', data);
  },
  getHistory: () => api.get('/api/analysis/history'),
  getAnalysisById: (id) => api.get(`/api/analysis/${id}`),
  getUserCV: () => api.get('/api/profile/me'),
};

export default analysisAPI;