const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  generateTailoredResume,
  getUserResumes,
  getResumeById,
  deleteResume,
  generateJobDescription,
  saveResumeFile,
  downloadResumeFile,
  analyzeCV,
  saveUserCV,
  getUserCVs,
  deleteCV,
  generateAISummary,
} = require('../Controllers/resumeController');

// All routes require authentication
router.use(protect);

// ============ SPECIFIC ROUTES FIRST (before :id routes) ============
// CV Analysis
router.post('/analyze-cv', analyzeCV);

// CV Management (specific routes)
router.get('/user-cvs', getUserCVs);  // MUST come before /:id
router.post('/save-cv', saveUserCV);
router.post('/generate-summary', generateAISummary);
router.delete('/cv/:id', deleteCV);

// Resume generation
router.post('/generate', generateTailoredResume);
router.post('/generate-job-description', generateJobDescription);

// Resume file management
router.post('/save-file', saveResumeFile);
router.get('/download/:id', downloadResumeFile);

// ============ GENERIC ROUTES LAST (with :id parameters) ============
router.get('/', getUserResumes);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);

module.exports = router;