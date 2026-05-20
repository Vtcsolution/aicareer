// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
  },
  // Add to User schema
// Add to User schema
savedCVs: [{
  filename: String,
  originalName: String,
  path: String,
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  size: Number,
  isTailoredResume: {
    type: Boolean,
    default: false
  },
  template: String,
  formData: {
    fullName: String,
    email: String,
    phone: String,
    location: String,
    summary: String,
    skills: [String],
    experiences: [{
      title: String,
      company: String,
      location: String,
      startDate: String,
      endDate: String,
      current: Boolean,
      achievements: [String]
    }],
    education: [{
      degree: String,
      institution: String,
      location: String,
      graduationYear: String,
      grade: String
    }]
  }
}],
cvExperience: [{
  title: String,
  company: String,
  date: String,
  achievements: [String]
}],
cvSummary: String,
  // NEW FIELDS
  photoUrl: {
    type: String,
    default: null,
  },
  cvUrl: {
    type: String,
    default: null,
  },
  cvFileName: {
    type: String,
    default: null,
  },
  cvAnalyzed: {
    type: Boolean,
    default: false,
  },
  cvSkills: [{
    type: String,
  }],
  cvExtractedText: {
    type: String,
    default: null,
  },
  // Existing fields
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  profile: {
    skills: String,
    interests: String,
    goalJob: String,
    experienceLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'junior', 'mid', 'senior', 'lead'],
      default: 'mid',
    },
  },
  profileId: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);