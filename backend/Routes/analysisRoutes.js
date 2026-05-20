// backend/routes/analysisRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  analyzeCVAgainstJob,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
} = require('../Controllers/analysisController');

// All routes require authentication
router.use(protect);

router.post('/analyze', analyzeCVAgainstJob);
router.get('/history', getAnalysisHistory);
router.get('/:id', getAnalysisById);
router.delete('/:id', deleteAnalysis);

module.exports = router;