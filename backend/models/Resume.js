const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    default: 'My Resume',
  },
  originalCV: {
    type: String,
  },
  tailoredResume: {
    type: String, // URL to saved PDF file
  },
  tailoredResumePath: {
    type: String, // Server file path
  },
  jobTitle: {
    type: String,
  },
  companyName: {
    type: String,
  },
  jobDescription: {
    type: String,
  },
  tailoredContent: {
    type: Object,
  },
  template: {
    type: String,
    enum: ['modern', 'classic', 'executive'],
    default: 'modern',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update updatedAt on save
resumeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Resume', resumeSchema);