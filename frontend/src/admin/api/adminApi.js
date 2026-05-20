// frontend/src/admin/api/adminApi.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const adminApi = axios.create({
  baseURL: `${API_BASE_URL}/api/admin`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add admin token to every request
adminApi.interceptors.request.use(
  (config) => {
    const adminKey = localStorage.getItem('adminKey');
    if (adminKey) {
      config.headers['x-admin-key'] = adminKey;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle unauthorized responses
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminKey');
      localStorage.removeItem('adminAuthenticated');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Admin API methods
export const adminAPI = {
  // ============ AUTHENTICATION ============
  login: async (key) => {
    if (key === 'admin123') {
      localStorage.setItem('adminKey', key);
      localStorage.setItem('adminAuthenticated', 'true');
      return { success: true, message: 'Login successful' };
    }
    throw new Error('Invalid admin key');
  },
  
  logout: () => {
    localStorage.removeItem('adminKey');
    localStorage.removeItem('adminAuthenticated');
    window.location.href = '/admin/login';
  },
  
  isAuthenticated: () => {
    return localStorage.getItem('adminAuthenticated') === 'true' && localStorage.getItem('adminKey') !== null;
  },
  
  // ============ DASHBOARD STATS ============
  getDashboardStats: () => adminApi.get('/dashboard/stats'),
  
  // ============ CAREER MANAGEMENT ============
  // Get all careers
  getCareers: () => adminApi.get('/careers'),
  
  // Get single career by ID
  getCareer: (id) => adminApi.get(`/careers/${id}`),
  
  // Create new career
  createCareer: (data) => adminApi.post('/careers', data),
  
  // Update existing career
  updateCareer: (id, data) => adminApi.put(`/careers/${id}`, data),
  
  // Delete career
  deleteCareer: (id) => adminApi.delete(`/careers/${id}`),
autoFetchCareerData: (title, experienceLevel) => adminApi.post('/auto-fetch-career', { 
  title: title, 
  experienceLevel: experienceLevel 
}),  
  // Toggle career active/inactive status
  toggleCareerStatus: (id) => adminApi.patch(`/careers/${id}/toggle`),
  
  // Bulk import careers (JSON array)
  bulkImportCareers: (careers) => adminApi.post('/careers/bulk-import', { careers }),
  
  // ============ USER MANAGEMENT ============
  // Get all users
  getUsers: () => adminApi.get('/users'),
  
  // Get single user by ID
  getUser: (id) => adminApi.get(`/users/${id}`),
  
  // Update user profile
  updateUser: (id, data) => adminApi.put(`/users/${id}`, data),
  
  // Delete user
  deleteUser: (id) => adminApi.delete(`/users/${id}`),
  
  // Get career recommendations for specific user
  getUserCareerRecommendations: (userId) => adminApi.get(`/users/${userId}/recommendations`),
  
  // ============ SKILLS MANAGEMENT (via careers) ============
  // Get all unique skills from all careers
  getAllSkills: () => adminApi.get('/skills'),
  getApiSettings: () => adminApi.get('/api-settings'),
updateGeminiApiKey: (apiKey) => adminApi.post('/api-settings/gemini', { geminiApiKey: apiKey }),
  // Get all unique interests from all careers
  getAllInterests: () => adminApi.get('/interests'),
  
  // Get all goal jobs from all careers
  getAllGoalJobs: () => adminApi.get('/goal-jobs'),
};

export default adminApi;