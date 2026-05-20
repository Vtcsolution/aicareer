// backend/controllers/profileController.js
const UserProfile = require('../models/UserProfile');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// Helper function to generate unique profile ID
const generateProfileId = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `PROF-${timestamp}-${random}`;
};

// ============ USER PROFILE MANAGEMENT (Photo, CV, User Info) ============

// @desc    Get current user's profile info
// @route   GET /api/profile/me
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photoUrl: user.photoUrl || null,
        cvUrl: user.cvUrl || null,
        cvFileName: user.cvFileName || null,
        cvAnalyzed: user.cvAnalyzed || false,
        cvSkills: user.cvSkills || [],
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile',
      error: error.message,
    });
  }
};

// @desc    Update user profile (name, email)
// @route   PUT /api/profile/me
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    if (name) user.name = name;
    if (email) user.email = email;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
};

// @desc    Upload profile photo
// @route   POST /api/profile/upload-photo
// @access  Private
const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Delete old photo if exists
    if (user.photoUrl) {
      const oldPhotoPath = path.join(__dirname, '..', user.photoUrl);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Update user with new photo URL
    user.photoUrl = `/uploads/photos/${req.file.filename}`;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Photo uploaded successfully',
      photoUrl: user.photoUrl,
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload photo',
      error: error.message,
    });
  }
};

// @desc    Upload CV file
// @route   POST /api/profile/upload-cv
// @access  Private
const uploadCVFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Delete old CV if exists
    if (user.cvUrl) {
      const oldCVPath = path.join(__dirname, '..', user.cvUrl);
      if (fs.existsSync(oldCVPath)) {
        fs.unlinkSync(oldCVPath);
      }
    }

    // Update user with new CV URL
    user.cvUrl = `/uploads/cvs/${req.file.filename}`;
    user.cvFileName = req.file.filename;
    user.cvAnalyzed = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'CV uploaded successfully',
      cvUrl: user.cvUrl,
    });
  } catch (error) {
    console.error('Upload CV error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload CV',
      error: error.message,
    });
  }
};

// ============ CAREER ASSESSMENT PROFILES (Existing) ============

// @desc    Create new user career assessment profile
// @route   POST /api/profile
// @access  Private
const createProfile = async (req, res) => {
  try {
    const { skills, interests, goalJob, experienceLevel } = req.body;

    console.log('Received data:', { skills, interests, goalJob, experienceLevel });

    if (!skills || !interests || !goalJob) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: skills, interests, goalJob',
      });
    }

    let profileId = generateProfileId();
    let existingProfile = await UserProfile.findOne({ profileId });
    
    while (existingProfile) {
      profileId = generateProfileId();
      existingProfile = await UserProfile.findOne({ profileId });
    }

    const profile = new UserProfile({
      skills,
      interests,
      goalJob,
      experienceLevel: experienceLevel || 'beginner',
      profileId: profileId,
      userId: req.user.id, // Link to user
    });

    await profile.save();

    // Also update the user's profile reference
    await User.findByIdAndUpdate(req.user.id, { 
      profileId: profileId,
      'profile.skills': skills,
      'profile.interests': interests,
      'profile.goalJob': goalJob,
      'profile.experienceLevel': experienceLevel,
    });

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      profileId: profile.profileId,
      createdAt: profile.createdAt,
      data: {
        skills: profile.skills,
        interests: profile.interests,
        goalJob: profile.goalJob,
        experienceLevel: profile.experienceLevel,
      },
    });
  } catch (error) {
    console.error('Create profile error:', error);
    
    if (error.code === 11000) {
      try {
        const { skills, interests, goalJob, experienceLevel } = req.body;
        const newProfileId = generateProfileId();
        const profile = new UserProfile({
          skills,
          interests,
          goalJob,
          experienceLevel: experienceLevel || 'beginner',
          profileId: newProfileId,
          userId: req.user.id,
        });
        await profile.save();
        
        return res.status(201).json({
          success: true,
          message: 'Profile created successfully (retry)',
          profileId: profile.profileId,
          createdAt: profile.createdAt,
          data: {
            skills: profile.skills,
            interests: profile.interests,
            goalJob: profile.goalJob,
            experienceLevel: profile.experienceLevel,
          },
        });
      } catch (retryError) {
        return res.status(500).json({
          success: false,
          message: 'Server error after retry',
          error: retryError.message,
        });
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// backend/controllers/resumeController.js - Update analyzeCV to store experience

const analyzeCV = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user || !user.cvUrl) {
      return res.status(404).json({
        success: false,
        message: 'No CV found. Please upload a CV first.',
      });
    }
    
    // Get the PDF file path
    const pdfPath = path.join(__dirname, '..', user.cvUrl);
    
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({
        success: false,
        message: 'CV file not found on server. Please upload again.',
      });
    }
    
    // Extract text from PDF
    const dataBuffer = fs.readFileSync(pdfPath);
    const pdfData = await pdfParse(dataBuffer);
    const extractedText = pdfData.text;
    
    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from PDF. Please ensure the PDF contains text.',
      });
    }
    
    // Import and call the AI analysis service
    const { analyzeCVWithAI } = require('../services/geminiService');
    const analysis = await analyzeCVWithAI(extractedText, user.name);
    
    // Store extracted data in user object
    user.cvSkills = analysis.skills || [];
    user.cvExtractedText = extractedText.substring(0, 5000);
    user.cvAnalyzed = true;
    user.cvExperience = analysis.experience || [];
    user.cvSummary = analysis.summary || '';
    user.cvInterests = analysis.interests || [];
    user.cvExperienceLevel = analysis.experienceLevel || 'mid';
    user.cvYearsOfExperience = analysis.yearsOfExperience || 0;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'CV analysis complete',
      data: {
        skills: analysis.skills,
        experience: analysis.experience,
        summary: analysis.summary,
        interests: analysis.interests,
        experienceLevel: analysis.experienceLevel,
        yearsOfExperience: analysis.yearsOfExperience,
        strengths: analysis.strengths,
      },
    });
    
  } catch (error) {
    console.error('CV analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze CV',
      error: error.message,
    });
  }
};

const getProfileById = async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ profileId: req.params.profileId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        profileId: profile.profileId,
        skills: profile.skills,
        interests: profile.interests,
        goalJob: profile.goalJob,
        experienceLevel: profile.experienceLevel,
        createdAt: profile.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get all user profiles
// @route   GET /api/profile
// @access  Admin only
const getAllProfiles = async (req, res) => {
  try {
    const profiles = await UserProfile.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile/:profileId
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { skills, interests, goalJob, experienceLevel } = req.body;
    
    const profile = await UserProfile.findOne({ profileId: req.params.profileId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }
    
    if (skills) profile.skills = skills;
    if (interests) profile.interests = interests;
    if (goalJob) profile.goalJob = goalJob;
    if (experienceLevel) profile.experienceLevel = experienceLevel;
    
    await profile.save();
    
    // Update user's profile reference
    await User.findByIdAndUpdate(req.user.id, {
      'profile.skills': skills,
      'profile.interests': interests,
      'profile.goalJob': goalJob,
      'profile.experienceLevel': experienceLevel,
    });
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        profileId: profile.profileId,
        skills: profile.skills,
        interests: profile.interests,
        goalJob: profile.goalJob,
        experienceLevel: profile.experienceLevel,
        updatedAt: profile.updatedAt,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete user profile
// @route   DELETE /api/profile/:profileId
// @access  Private
const deleteProfile = async (req, res) => {
  try {
    const profile = await UserProfile.findOneAndDelete({ profileId: req.params.profileId });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Profile deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

module.exports = {
  createProfile,
  getProfileById,
  getAllProfiles,
  updateProfile,
  deleteProfile,
  uploadProfilePhoto,
  uploadCVFile,
  getUserProfile,
  analyzeCV ,
  updateUserProfile,
};