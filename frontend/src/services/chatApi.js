// frontend/src/services/chatApi.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const chatApi = axios.create({
  baseURL: `${API_BASE_URL}/api/chat`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to every request
chatApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const chatAPI = {
  // Sessions
  getSessions: () => chatApi.get('/sessions'),
  createSession: (title) => chatApi.post('/sessions', { title }),
  deleteSession: (sessionId) => chatApi.delete(`/sessions/${sessionId}`),
  
  // Messages
  getMessages: (sessionId) => chatApi.get(`/sessions/${sessionId}/messages`),
  sendMessage: (data) => chatApi.post('/send', data),
};

export default chatApi;