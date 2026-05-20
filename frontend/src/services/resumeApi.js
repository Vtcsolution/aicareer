import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const resumeAPI = {
  // Get user profile
  getUserProfile: () => api.get('/api/profile/me'),
  
  // Get user's saved CVs
  getUserCVs: () => api.get('/api/resume/user-cvs'),
  
  // Save CV
  saveCV: (data) => api.post('/api/resume/save-cv', data),
  
  // Generate AI summary
  generateAISummary: (data) => api.post('/api/resume/generate-summary', data),
  
  // Delete CV
  deleteCV: (id) => api.delete(`/api/resume/cv/${id}`),
  
  // Get single CV
  getCV: (id) => api.get(`/api/resume/cv/${id}`),
};

export default resumeAPI;