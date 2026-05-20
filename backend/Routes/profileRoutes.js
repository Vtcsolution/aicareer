// backend/routes/profileRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadPhoto, uploadCV } = require('../middleware/upload');
const {
  createProfile,
  getProfileById,
  getAllProfiles,
  updateProfile,
  deleteProfile,
  uploadProfilePhoto,
  uploadCVFile,
  getUserProfile,
  updateUserProfile,
  analyzeCV,
} = require('../Controllers/profileController');

// ============ USER PROFILE MANAGEMENT (with auth) ============
router.use(protect); // All routes below require authentication

// Get current user profile & update
router.get('/me', getUserProfile);
router.put('/me', updateUserProfile);

// CV Analysis - POST
router.post('/analyze-cv', analyzeCV);

// Photo and CV upload
router.post('/upload-photo', uploadPhoto, uploadProfilePhoto);
router.post('/upload-cv', uploadCV, uploadCVFile);

// ============ CAREER ASSESSMENT PROFILES ============
router.route('/')
  .post(createProfile)
  .get(getAllProfiles);

router.route('/:profileId')
  .get(getProfileById)
  .put(updateProfile)
  .delete(deleteProfile);

module.exports = router;