// backend/models/ApiSettings.js
const mongoose = require('mongoose');

const apiSettingsSchema = new mongoose.Schema({
  geminiApiKey: {
    type: String,
    required: true,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  updatedBy: {
    type: String,
    default: 'admin',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('ApiSettings', apiSettingsSchema);