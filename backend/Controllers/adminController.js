// backend/controllers/adminController.js
const Career = require('../models/Career');
const UserProfile = require('../models/UserProfile');
const { fetchCareerData } = require('../services/geminiService');
const ApiSettings = require('../models/ApiSettings');

// ============ HELPER FUNCTIONS ============

// Calculate match percentage between user skills and career requirements
const calculateMatchPercentage = (userSkills, requiredSkills) => {
  if (!userSkills || !requiredSkills || requiredSkills.length === 0) return 0;
  
  const userSkillsArray = userSkills.toLowerCase().split(',').map(s => s.trim());
  const requiredSkillsArray = requiredSkills.map(s => s.toLowerCase());
  
  let matchedCount = 0;
  for (const requiredSkill of requiredSkillsArray) {
    for (const userSkill of userSkillsArray) {
      if (userSkill.includes(requiredSkill) || requiredSkill.includes(userSkill)) {
        matchedCount++;
        break;
      }
    }
  }
  
  return Math.round((matchedCount / requiredSkillsArray.length) * 100);
};

// Get missing skills for a career
const getMissingSkills = (userSkills, requiredSkills) => {
  if (!userSkills) return requiredSkills;
  
  const userSkillsArray = userSkills.toLowerCase().split(',').map(s => s.trim());
  const requiredSkillsArray = requiredSkills.map(s => s.toLowerCase());
  
  const missing = [];
  for (const requiredSkill of requiredSkillsArray) {
    let found = false;
    for (const userSkill of userSkillsArray) {
      if (userSkill.includes(requiredSkill) || requiredSkill.includes(userSkill)) {
        found = true;
        break;
      }
    }
    if (!found) {
      missing.push(requiredSkill);
    }
  }
  
  return missing;
};

// ============ CAREER MANAGEMENT ============

// Create new career with auto-fetch from Gemini
const createCareer = async (req, res) => {
  try {
    let {
      title,
      description,
      requiredSkills,
      interests,
      experienceLevels,
      averageSalary,
      growthRate,
      commonRoles
    } = req.body;
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Career title is required'
      });
    }
    
    // Check if career already exists
    const existingCareer = await Career.findOne({ title });
    if (existingCareer) {
      return res.status(400).json({
        success: false,
        message: 'Career with this title already exists'
      });
    }
    
    // Auto-fetch from Gemini if data missing
   // backend/controllers/adminController.js - Update createCareer function

// Auto-fetch from Gemini - NO MOCK DATA
if (!averageSalary || !requiredSkills || requiredSkills.length === 0) {
  console.log(`🤖 Auto-fetching data from Gemini API for: ${title}`);
  
  try {
    const liveData = await fetchCareerData(title);
    
    if (!averageSalary) averageSalary = liveData.salaryRange;
    if (!growthRate) growthRate = liveData.growthRate;
    if (!requiredSkills || requiredSkills.length === 0) requiredSkills = liveData.requiredSkills;
    if (!commonRoles || commonRoles.length === 0) commonRoles = liveData.commonRoles;
    if (!description) {
      description = `${title} - ${liveData.industryTrends || 'A growing career field.'}`;
    }
    
    console.log(`✅ Gemini API data received for: ${title}`);
    
  } catch (error) {
    console.error(`❌ Gemini API failed for ${title}:`, error.message);
    // Return error to frontend - don't use mock data
    return res.status(500).json({
      success: false,
      message: `Failed to fetch career data from Gemini API: ${error.message}`
    });
  }
}
    
    // Set defaults if still missing
    if (!experienceLevels || experienceLevels.length === 0) {
      experienceLevels = ["beginner", "intermediate"];
    }
    if (!description) {
      description = `A career as a ${title} with growing opportunities in the industry.`;
    }
    if (!requiredSkills || requiredSkills.length === 0) {
      requiredSkills = ["Communication", "Teamwork", "Problem Solving"];
    }
    if (!interests || interests.length === 0) {
      interests = ["Professional", "Career Development"];
    }
    if (!averageSalary) averageSalary = "$50,000 - $80,000";
    if (!growthRate) growthRate = "12%";
    if (!commonRoles || commonRoles.length === 0) {
      commonRoles = [`${title}`, `Senior ${title}`];
    }
    
    const career = new Career({
      title,
      description,
      requiredSkills,
      interests,
      experienceLevels,
      averageSalary,
      growthRate,
      commonRoles,
      createdBy: 'admin',
      isActive: true,
      lastDataUpdate: new Date()
    });
    
    await career.save();
    
    res.status(201).json({
      success: true,
      message: 'Career created successfully with AI-powered data',
      data: career,
      aiGenerated: !req.body.averageSalary || !req.body.requiredSkills
    });
    
  } catch (error) {
    console.error('Error creating career:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create career',
      error: error.message
    });
  }
};

// Update career
const updateCareer = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const career = await Career.findByIdAndUpdate(
      id,
      { ...updateData, updatedBy: 'admin' },
      { new: true, runValidators: true }
    );
    
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Career updated successfully',
      data: career
    });
  } catch (error) {
    console.error('Error updating career:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update career',
      error: error.message
    });
  }
};

// Get single career by ID (admin)
const getCareerById = async (req, res) => {
  try {
    const { id } = req.params;
    const career = await Career.findById(id);
    
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: career
    });
  } catch (error) {
    console.error('Error fetching career:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch career',
      error: error.message
    });
  }
};

// Delete career
const deleteCareer = async (req, res) => {
  try {
    const { id } = req.params;
    
    const career = await Career.findByIdAndDelete(id);
    
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Career deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting career:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete career',
      error: error.message
    });
  }
};

// Toggle career active status
const toggleCareerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const career = await Career.findById(id);
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }
    
    career.isActive = !career.isActive;
    await career.save();
    
    res.status(200).json({
      success: true,
      message: `Career ${career.isActive ? 'activated' : 'deactivated'} successfully`,
      data: career
    });
  } catch (error) {
    console.error('Error toggling career status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle career status',
      error: error.message
    });
  }
};

// Get all careers (admin view)
const getAllCareersAdmin = async (req, res) => {
  try {
    const careers = await Career.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: careers.length,
      data: careers
    });
  } catch (error) {
    console.error('Error fetching careers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch careers',
      error: error.message
    });
  }
};

// Bulk import careers (for initial setup)
const bulkImportCareers = async (req, res) => {
  try {
    const { careers } = req.body;
    
    if (!careers || !Array.isArray(careers)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid careers data. Expected array of careers.'
      });
    }
    
    let imported = 0;
    let failed = 0;
    const errors = [];
    
    for (const careerData of careers) {
      try {
        const existing = await Career.findOne({ title: careerData.title });
        if (!existing) {
          await Career.create(careerData);
          imported++;
        } else {
          failed++;
          errors.push(`${careerData.title} already exists`);
        }
      } catch (err) {
        failed++;
        errors.push(`${careerData.title}: ${err.message}`);
      }
    }
    
    res.status(200).json({
      success: true,
      message: `Import completed: ${imported} imported, ${failed} failed`,
      imported,
      failed,
      errors: errors.slice(0, 10)
    });
  } catch (error) {
    console.error('Error bulk importing careers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import careers',
      error: error.message
    });
  }
};

// Refresh career data from Gemini API
const refreshCareerData = async (req, res) => {
  try {
    const { id } = req.params;
    const career = await Career.findById(id);
    
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }
    
    const liveData = await fetchCareerData(career.title);
    
    career.averageSalary = liveData.salaryRange;
    career.growthRate = liveData.growthRate;
    career.requiredSkills = liveData.requiredSkills;
    career.commonRoles = liveData.commonRoles;
    career.lastDataUpdate = new Date();
    
    await career.save();
    
    res.status(200).json({
      success: true,
      message: 'Career data refreshed from live sources',
      data: career
    });
  } catch (error) {
    console.error('Error refreshing career data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh career data',
      error: error.message
    });
  }
};

// ============ USER MANAGEMENT ============

// Get all user profiles (admin view)
const getAllUsers = async (req, res) => {
  try {
    const users = await UserProfile.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// Get single user by ID
const getUserById = async (req, res) => {
  try {
    const user = await UserProfile.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

// Update user profile (admin)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { skills, interests, goalJob, experienceLevel } = req.body;
    
    const user = await UserProfile.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (skills) user.skills = skills;
    if (interests) user.interests = interests;
    if (goalJob) user.goalJob = goalJob;
    if (experienceLevel) user.experienceLevel = experienceLevel;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};


// backend/controllers/adminController.js - Add these functions


// Get current API settings
const getApiSettings = async (req, res) => {
  try {
    let settings = await ApiSettings.findOne();
    
    if (!settings) {
      // Return default but don't expose full key
      settings = {
        geminiApiKey: process.env.GEMINI_API_KEY ? '********' + process.env.GEMINI_API_KEY.slice(-4) : 'Not configured',
        lastUpdated: new Date(),
      };
    } else {
      // Mask the API key for display
      settings = {
        ...settings.toObject(),
        geminiApiKey: settings.geminiApiKey ? '********' + settings.geminiApiKey.slice(-4) : 'Not configured',
      };
    }
    
    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error('Error fetching API settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API settings',
      error: error.message,
    });
  }
};

// Update Gemini API key
const updateGeminiApiKey = async (req, res) => {
  try {
    const { geminiApiKey } = req.body;
    
    if (!geminiApiKey || !geminiApiKey.startsWith('AIzaSy')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid API key format. Key should start with AIzaSy',
      });
    }
    
    // Update or create settings
    let settings = await ApiSettings.findOne();
    
    if (settings) {
      settings.geminiApiKey = geminiApiKey;
      settings.lastUpdated = new Date();
      settings.updatedBy = 'admin';
      await settings.save();
    } else {
      settings = await ApiSettings.create({
        geminiApiKey: geminiApiKey,
        updatedBy: 'admin',
      });
    }
    
    // Also update environment variable for current session
    process.env.GEMINI_API_KEY = geminiApiKey;
    
    // Test the new API key
    const testResult = await testGeminiApiKey(geminiApiKey);
    
    res.status(200).json({
      success: true,
      message: testResult.valid ? 'API key updated and working!' : 'API key updated but test failed. Please check the key.',
      data: {
        geminiApiKey: '********' + geminiApiKey.slice(-4),
        lastUpdated: settings.lastUpdated,
        testResult: testResult,
      },
    });
    
  } catch (error) {
    console.error('Error updating API key:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update API key',
      error: error.message,
    });
  }
};

// Test Gemini API key
const testGeminiApiKey = async (apiKey) => {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: "Say 'API works'" }]
        }]
      })
    });
    
    if (response.ok) {
      return { valid: true, message: 'API key is valid and working!' };
    } else {
      const error = await response.json();
      return { valid: false, message: error.error?.message || 'Invalid API key' };
    }
  } catch (error) {
    return { valid: false, message: error.message };
  }
};


// Delete user profile
const deleteUser = async (req, res) => {
  try {
    const user = await UserProfile.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// Get user career recommendations (admin view)
const getUserRecommendations = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await UserProfile.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const careers = await Career.find({ isActive: true });
    
    const recommendations = careers.map(career => {
      const matchPercentage = calculateMatchPercentage(user.skills || '', career.requiredSkills);
      const missingSkills = getMissingSkills(user.skills || '', career.requiredSkills);
      
      return {
        id: career._id,
        title: career.title,
        matchPercentage,
        missingSkills,
        requiredSkills: career.requiredSkills,
        averageSalary: career.averageSalary,
        growthRate: career.growthRate
      };
    });
    
    recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
    
    res.status(200).json({
      success: true,
      recommendations: recommendations.slice(0, 5)
    });
  } catch (error) {
    console.error('Error getting user recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recommendations',
      error: error.message
    });
  }
};

// ============ DASHBOARD STATS ============

// Get admin dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalCareers = await Career.countDocuments();
    const activeCareers = await Career.countDocuments({ isActive: true });
    const totalUsers = await UserProfile.countDocuments();
    const recentUsers = await UserProfile.find().sort({ createdAt: -1 }).limit(5);
    
    res.status(200).json({
      success: true,
      stats: {
        totalCareers,
        activeCareers,
        totalUsers,
        inactiveCareers: totalCareers - activeCareers
      },
      recentUsers
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats',
      error: error.message
    });
  }
};

// ============ EXPORTS ============

module.exports = {
  // Career management
  createCareer,
  updateCareer,
  deleteCareer,
  toggleCareerStatus,
  getAllCareersAdmin,
  getCareerById,
  bulkImportCareers,
  refreshCareerData,
  getApiSettings,
  updateGeminiApiKey,
  // User management
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserRecommendations,
  // Dashboard
  getDashboardStats
};