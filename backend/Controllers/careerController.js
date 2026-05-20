// backend/controllers/careerController.js
const Career = require('../models/Career');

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
const suggestCareersFromSkills = async (req, res) => {
  try {
    const { skills, experienceLevel } = req.body;
    
    if (!skills) {
      return res.status(400).json({
        success: false,
        message: 'Skills are required'
      });
    }
    
    const { fetchCareerSuggestions } = require('../services/geminiService');
    const suggestions = await fetchCareerSuggestions(skills, experienceLevel);
    
    res.status(200).json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error('Error suggesting careers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to suggest careers',
      error: error.message
    });
  }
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

// Get all unique skills from careers
const getAllSkills = async (req, res) => {
  try {
    const careers = await Career.find({ isActive: true });
    
    const skillsSet = new Set();
    careers.forEach(career => {
      if (career.requiredSkills && Array.isArray(career.requiredSkills)) {
        career.requiredSkills.forEach(skill => {
          if (skill && typeof skill === 'string') skillsSet.add(skill.trim());
        });
      }
    });
    
    const skills = Array.from(skillsSet).sort();
    
    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills
    });
  } catch (error) {
    console.error('Error fetching skills:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch skills',
      error: error.message
    });
  }
};

// Get all unique interests from careers
const getAllInterests = async (req, res) => {
  try {
    const careers = await Career.find({ isActive: true });
    
    const interestsSet = new Set();
    
    careers.forEach(career => {
      // Add interests from interests array
      if (career.interests && Array.isArray(career.interests)) {
        career.interests.forEach(interest => {
          if (interest && typeof interest === 'string') interestsSet.add(interest.trim());
        });
      }
      // Also add career title as interest option
      if (career.title) interestsSet.add(career.title);
    });
    
    const interests = Array.from(interestsSet).sort();
    
    res.status(200).json({
      success: true,
      count: interests.length,
      data: interests
    });
  } catch (error) {
    console.error('Error fetching interests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch interests',
      error: error.message
    });
  }
};

// Get all goal jobs from career titles and common roles
const getAllGoalJobs = async (req, res) => {
  try {
    const careers = await Career.find({ isActive: true });
    
    const goalJobsSet = new Set();
    
    careers.forEach(career => {
      if (career.title) goalJobsSet.add(career.title);
      if (career.commonRoles && Array.isArray(career.commonRoles)) {
        career.commonRoles.forEach(role => {
          if (role && typeof role === 'string') goalJobsSet.add(role.trim());
        });
      }
    });
    
    const goalJobs = Array.from(goalJobsSet).sort();
    
    res.status(200).json({
      success: true,
      count: goalJobs.length,
      data: goalJobs
    });
  } catch (error) {
    console.error('Error fetching goal jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch goal jobs',
      error: error.message
    });
  }
};

// Get career recommendations for user
const getRecommendations = async (req, res) => {
  try {
    const { skills, experienceLevel, goalJob } = req.body;
    
    if (!skills) {
      return res.status(400).json({
        success: false,
        message: 'Skills are required for recommendations'
      });
    }
    
    const careers = await Career.find({ isActive: true });
    
    if (careers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No career paths found. Please contact admin.'
      });
    }
    
    const recommendations = careers.map(career => {
      const matchPercentage = calculateMatchPercentage(skills, career.requiredSkills);
      const missingSkills = getMissingSkills(skills, career.requiredSkills);
      
      return {
        id: career._id,
        title: career.title,
        description: career.description,
        requiredSkills: career.requiredSkills,
        missingSkills: missingSkills,
        matchedSkills: career.requiredSkills.filter(skill => 
          !missingSkills.includes(skill.toLowerCase())
        ),
        matchPercentage: matchPercentage,
        averageSalary: career.averageSalary,
        growthRate: career.growthRate,
        commonRoles: career.commonRoles,
        isEligible: matchPercentage >= 40,
        requiredSkillCount: career.requiredSkills.length,
        matchedSkillCount: career.requiredSkills.length - missingSkills.length
      };
    });
    
    recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
    
    const experienceFiltered = recommendations.filter(career => 
      career.experienceLevels?.includes(experienceLevel || 'beginner')
    );
    
    const topRecommendations = experienceFiltered.slice(0, 5);
    
    res.status(200).json({
      success: true,
      total: topRecommendations.length,
      userProfile: {
        skills,
        experienceLevel: experienceLevel || 'beginner',
        goalJob: goalJob || 'Not specified'
      },
      recommendations: topRecommendations
    });
    
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get career recommendations',
      error: error.message
    });
  }
};

// Get all careers (public)
const getAllCareers = async (req, res) => {
  try {
    const careers = await Career.find({ isActive: true }).sort({ title: 1 });
    
    res.status(200).json({
      success: true,
      count: careers.length,
      data: careers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch careers',
      error: error.message
    });
  }
};

// Get single career by ID
const getCareerById = async (req, res) => {
  try {
    const career = await Career.findById(req.params.id);
    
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
    res.status(500).json({
      success: false,
      message: 'Failed to fetch career',
      error: error.message
    });
  }
};

module.exports = {
  getRecommendations,
  getAllCareers,
  getCareerById,
  getAllSkills,
  getAllInterests,
  getAllGoalJobs,
  suggestCareersFromSkills,
  calculateMatchPercentage,
  getMissingSkills
};