// backend/models/UserProfile.js
const mongoose = require('mongoose');

const userProfileSchema = new mongoose.Schema({
  skills: {
    type: String,
    required: true,
    trim: true,
  },
  interests: {
    type: String,
    required: true,
    trim: true,
  },
  goalJob: {
    type: String,
    required: true,
    trim: true,
  },
  experienceLevel: {
    type: String,
    required: true,
    enum: ['beginner', 'intermediate', 'advanced', 'junior', 'mid', 'senior', 'lead'],
    default: 'mid',
  },
  profileId: {
    type: String,
    unique: true,
  },
}, {
  timestamps: true,
});

// Generate unique profile ID before saving
userProfileSchema.pre('save', function(next) {
  if (!this.profileId) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    this.profileId = `PROF-${timestamp}-${random}`;
  }
  next();
});

module.exports = mongoose.model('UserProfile', userProfileSchema);