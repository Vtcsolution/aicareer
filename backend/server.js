// backend/server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');
const profileRoutes = require('./Routes/profileRoutes');
const careerRoutes = require('./Routes/careerRoutes');
const adminRoutes = require('./Routes/adminRoutes');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./Routes/authRoutes');
const chatRoutes = require('./Routes/chatRoutes');
const resumeRoutes = require('./Routes/resumeRoutes');
const analysisRoutes = require('./Routes/analysisRoutes');

const path = require('path');

// Load environment variables
dotenv.config();

// Debug: Check if API key is loaded
console.log('=== Environment Check ===');
console.log('PORT:', process.env.PORT || 3000);
console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY);
console.log('========================');

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory (AFTER app is defined)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/profile', profileRoutes);
app.use('/api/careers', careerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/analysis', analysisRoutes);


app.get('/', (req, res) => {
  res.json({
    message: 'Career Copilot API is running',
    version: '2.0.0',
    milestones: {
      milestone1: 'User profile CRUD operations',
      milestone2: 'Career matching + Admin panel'
    },
    endpoints: {
      'POST /api/profile': 'Create user profile',
      'GET /api/profile': 'Get all profiles',
      'POST /api/careers/recommendations': 'Get career recommendations',
      'GET /api/careers': 'Get all careers',
      'POST /api/admin/careers': 'Create career (Admin)',
      'GET /api/admin/dashboard/stats': 'Get dashboard stats (Admin)'
    }
  });
});

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📍 API URL: http://0.0.0.0:${PORT}`);
});