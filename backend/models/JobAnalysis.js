// backend/models/JobAnalysis.js
const mongoose = require('mongoose');

const jobAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  jobTitle: {
    type: String,
    required: true,
  },
  companyName: {
    type: String,
  },
  requiredSkills: [{
    type: String,
  }],
  experienceRequired: {
    type: String,
  },
  jobDescription: {
    type: String,
  },
  cvSource: {
    type: String,
    enum: ['Resume Builder (direct)', 'Resume Builder (saved CV)', 'Dashboard (extracted text)', 'Dashboard (PDF extract)'],
    default: 'Dashboard (PDF extract)'
  },
  analysisResult: {
    matchPercentage: Number,
    matchedSkills: [String],
    missingSkills: [String],
    strengths: [String],
    weaknesses: [String],
    recommendations: [String],
    summary: String,
    interviewQuestions: [String],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('JobAnalysis', jobAnalysisSchema);