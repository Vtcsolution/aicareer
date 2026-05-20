// frontend/src/services/careerApi.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const careerApi = axios.create({
  baseURL: `${API_BASE_URL}/api/careers`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
careerApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const careerAPI = {
  getRecommendations: (userData) => careerApi.post('/recommendations', userData),
  getAllCareers: () => careerApi.get('/'),
  getCareerById: (id) => careerApi.get(`/${id}`),
  getAllSkills: () => careerApi.get('/skills'),
  getAllInterests: () => careerApi.get('/interests'),
  getAllGoalJobs: () => careerApi.get('/goal-jobs'),
  getCareerData: (data) => careerApi.post('/career-data', data),

};

export default careerApi;