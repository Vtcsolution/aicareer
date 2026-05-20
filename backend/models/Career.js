// backend/models/Career.js
const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Career title is required'],
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  requiredSkills: [{
    type: String,
    required: true,
  }],
  interests: [{
    type: String,
  }],
  experienceLevels: [{
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true,
  }],
  averageSalary: {
    type: String,
    required: true,
  },
  
  growthRate: {
    type: String,
    required: true,
  },
  commonRoles: [{
    type: String,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: String,
    default: 'system',
  },
  
 lastDataUpdate: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Career', careerSchema);