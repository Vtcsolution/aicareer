// backend/routes/adminRoutes.js - COMPLETE VERSION WITH AUTO-FETCH
const express = require('express');
const router = express.Router();
const { adminAuth } = require('../middleware/adminAuth');
const { fetchCareerData } = require('../services/geminiService');
const {
  createCareer,
  updateCareer,
  deleteCareer,
  toggleCareerStatus,
  getAllCareersAdmin,
  getCareerById,
  bulkImportCareers,
  getAllUsers,
  getUserById,
  updateUser,
  getUserRecommendations,
  deleteUser,
  getApiSettings,
  updateGeminiApiKey,
  refreshCareerData,
  getDashboardStats
} = require('../Controllers/adminController');

// Apply admin authentication to all routes
router.use(adminAuth);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// backend/routes/adminRoutes.js - Update auto-fetch endpoint

// backend/routes/adminRoutes.js - Update auto-fetch endpoint
router.post('/auto-fetch-career', async (req, res) => {
  try {
    const { title, experienceLevel } = req.body;
    
    // Validate inputs
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Career title is required'
      });
    }
    
    const careerTitle = title.trim();
    const expLevel = experienceLevel || 'mid';
    
    // Validate experience level
    const validExpLevels = ['junior', 'mid', 'senior', 'lead'];
    if (!validExpLevels.includes(expLevel)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid experience level. Must be junior, mid, senior, or lead'
      });
    }
    
    console.log(`🤖 Auto-fetching from Gemini: ${careerTitle} at ${expLevel} level`);
    
    // Map experience level to descriptive text for AI prompt
    const experienceMap = {
      junior: 'junior/entry level (0-2 years of experience)',
      mid: 'mid-level (3-5 years of experience)',
      senior: 'senior level (6-9 years of experience)',
      lead: 'lead/principal level (10+ years of experience)'
    };
    
    const experienceText = experienceMap[expLevel];
    
    // Fetch data from Gemini with both title AND experience
    const liveData = await fetchCareerData(careerTitle, experienceText);
    
    res.json({
      success: true,
      message: `Data fetched successfully for ${expLevel} level`,
      data: {
        description: `${careerTitle} (${expLevel} level) - ${liveData.industryTrends || 'A growing career field with excellent opportunities'}`,
        requiredSkills: liveData.requiredSkills || [],
        interests: [careerTitle.split(' ')[0] || careerTitle, "Professional Development"],
        salaryRange: liveData.salaryRange || "$50,000 - $80,000",
        growthRate: liveData.growthRate || "12%",
        commonRoles: liveData.commonRoles || [careerTitle, `Senior ${careerTitle}`]
      }
    });
    
  } catch (error) {
    console.error('Auto-fetch error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch career data from Gemini API'
    });
  }
});
// Career Management
router.post('/careers', createCareer);
router.get('/careers', getAllCareersAdmin);
router.get('/careers/:id', getCareerById);
router.put('/careers/:id', updateCareer);
router.delete('/careers/:id', deleteCareer);
router.patch('/careers/:id/toggle', toggleCareerStatus);
router.post('/careers/bulk-import', bulkImportCareers);
router.post('/careers/:id/refresh', refreshCareerData);
router.get('/api-settings', getApiSettings);
router.post('/api-settings/gemini', updateGeminiApiKey);
// User Management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.get('/users/:id/recommendations', getUserRecommendations);
router.delete('/users/:id', deleteUser);

module.exports = router;