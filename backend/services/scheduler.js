// backend/services/scheduler.js - Auto-refresh all careers weekly
const cron = require('node-cron');
const Career = require('../models/Career');
const { fetchCareerData } = require('./geminiService');

// Run every Sunday at 2 AM
cron.schedule('0 2 * * 0', async () => {
  console.log('Starting scheduled career data refresh...');
  const careers = await Career.find({ isActive: true });
  
  for (const career of careers) {
    try {
      const liveData = await fetchCareerData(career.title);
      career.averageSalary = liveData.salaryRange;
      career.growthRate = liveData.growthRate;
      career.requiredSkills = liveData.requiredSkills;
      career.lastDataUpdate = new Date();
      await career.save();
      console.log(`Refreshed data for ${career.title}`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Delay to avoid rate limits
    } catch (error) {
      console.error(`Failed to refresh ${career.title}:`, error.message);
    }
  }
  console.log('Scheduled refresh completed');
});