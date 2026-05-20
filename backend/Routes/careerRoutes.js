// backend/routes/careerRoutes.js
const express = require('express');
const router = express.Router();
const {
  getRecommendations,
  getAllCareers,
  getAllSkills,
  getAllInterests,
  getAllGoalJobs,
  getCareerById
} = require('../Controllers/careerController');
const { fetchCareerSuggestions, fetchCareerData } = require('../services/geminiService');

// SPECIFIC ROUTES (MUST COME FIRST)
router.post('/recommendations', getRecommendations);
router.get('/skills', getAllSkills);
router.get('/interests', getAllInterests);
router.get('/goal-jobs', getAllGoalJobs);

// NEW: AI-powered career suggestions based on skills (fallback if no DB matches)
router.post('/suggest-careers', async (req, res) => {
  try {
    const { skills, experienceLevel } = req.body;
    
    if (!skills) {
      return res.status(400).json({
        success: false,
        message: 'Skills are required'
      });
    }
    
    console.log(`🤖 AI suggesting careers for skills: ${skills}`);
    const suggestions = await fetchCareerSuggestions(skills, experienceLevel);
    
    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error('Career suggestion error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// NEW: Get career data with experience level (for user side)
router.post('/career-data', async (req, res) => {
  try {
    const { title, experienceLevel } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Career title is required'
      });
    }
    
    const expLevel = experienceLevel || 'mid';
    
    // Map experience level for API
    const experienceMap = {
      junior: 'junior/entry level (0-2 years experience)',
      mid: 'mid-level (3-5 years experience)',
      senior: 'senior level (6-9 years experience)',
      lead: 'lead/principal level (10+ years experience)'
    };
    
    const experienceText = experienceMap[expLevel];
    
    console.log(`📡 Fetching career data for: ${title} at ${expLevel} level`);
    
    // Fetch live data from Gemini
    const liveData = await fetchCareerData(title, experienceText);
    
    res.json({
      success: true,
      data: {
        requiredSkills: liveData.requiredSkills || [],
        interests: [title.split(' ')[0] || title, "Professional Development"],
        salaryRange: liveData.salaryRange || "$50,000 - $80,000",
        growthRate: liveData.growthRate || "12%",
        commonRoles: liveData.commonRoles || [],
        industryTrends: liveData.industryTrends || "Growing field",
        educationRequired: liveData.educationRequired || "Bachelor's degree"
      }
    });
    
  } catch (error) {
    console.error('Career data error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch career data from Gemini API'
    });
  }
});

// COLLECTION ROUTES
router.get('/', getAllCareers);

// DYNAMIC ROUTES (MUST COME LAST)
router.get('/:id', getCareerById);

module.exports = router;