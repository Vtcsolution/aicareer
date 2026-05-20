// frontend/src/services/api.js
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Profile APIs (Career Assessment)
export const profileAPI = {
  // Save new user career profile
  saveProfile: (profileData) => api.post('/api/profile', profileData),
  
  // Get profile by ID
  getProfile: (profileId) => api.get(`/api/profile/${profileId}`),
  
  // Get all profiles
  getAllProfiles: () => api.get('/api/profile'),
  
  // Update profile
  updateProfile: (profileId, updatedData) => api.put(`/api/profile/${profileId}`, updatedData),
  
  // Delete profile
  deleteProfile: (profileId) => api.delete(`/api/profile/${profileId}`),
  
  // ============ NEW USER PROFILE MANAGEMENT ============
  // Get current user profile (name, email, photo, CV)
  getUserProfile: () => api.get('/api/profile/me'),
  analyzeCV: () => api.post('/api/profile/analyze-cv'),

  // Update user profile (name, email)
  updateUserProfile: (data) => api.put('/api/profile/me', data),
  
  // Upload profile photo
  uploadPhoto: (formData) => api.post('/api/profile/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  
  // Upload CV
  uploadCV: (formData) => api.post('/api/profile/upload-cv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

export default api;