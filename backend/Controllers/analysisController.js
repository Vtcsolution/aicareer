// backend/controllers/analysisController.js
const JobAnalysis = require('../models/JobAnalysis');
const User = require('../models/User');
const { compareCVWithJob } = require('../services/geminiService');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

// Analyze CV against job requirements
const analyzeCVAgainstJob = async (req, res) => {
  try {
    const { 
      jobTitle, 
      companyName, 
      requiredSkills, 
      experienceRequired, 
      jobDescription,
      cvText // New: Accept CV text directly from frontend
    } = req.body;
    
    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Job title is required',
      });
    }
    
    let cvContent = null;
    let cvSource = null;
    
    // PRIORITY 1: Use CV text sent from frontend (from Resume Builder)
    if (cvText && cvText.trim().length > 0) {
      cvContent = cvText;
      cvSource = 'Resume Builder (direct)';
      console.log('✅ Using CV text from Resume Builder');
    }
    
    // PRIORITY 2: Check user's savedCVs array (from Resume Builder)
    if (!cvContent) {
      const user = await User.findById(req.user.id);
      if (user && user.savedCVs && user.savedCVs.length > 0) {
        // Get the most recent saved CV
        const latestCV = user.savedCVs.sort((a, b) => 
          new Date(b.uploadedAt) - new Date(a.uploadedAt)
        )[0];
        
        if (latestCV && latestCV.formData) {
          // Build CV text from saved CV form data
          const fd = latestCV.formData;
          cvContent = `
            PERSONAL INFORMATION:
            Name: ${fd.fullName || ''}
            Email: ${fd.email || ''}
            Phone: ${fd.phone || ''}
            Location: ${fd.location || ''}
            
            PROFESSIONAL SUMMARY:
            ${fd.summary || ''}
            
            SKILLS:
            ${fd.skills ? fd.skills.join(', ') : ''}
            
            WORK EXPERIENCE:
            ${fd.experiences ? fd.experiences.map(exp => `
              Title: ${exp.title}
              Company: ${exp.company}
              Location: ${exp.location || ''}
              Period: ${exp.startDate || ''} - ${exp.current ? 'Present' : (exp.endDate || '')}
              Achievements:
              ${exp.achievements ? exp.achievements.map(ach => `- ${ach}`).join('\n') : ''}
            `).join('\n') : ''}
            
            EDUCATION:
            ${fd.education ? fd.education.map(edu => `
              Degree: ${edu.degree}
              Institution: ${edu.institution}
              Year: ${edu.graduationYear || ''}
              Grade: ${edu.grade || ''}
            `).join('\n') : ''}
            
            CERTIFICATIONS:
            ${fd.certifications ? fd.certifications.join(', ') : ''}
            
            LANGUAGES:
            ${fd.languages ? fd.languages.join(', ') : ''}
            
            PROJECTS:
            ${fd.projects ? fd.projects.map(proj => `
              Name: ${proj.name}
              Technologies: ${proj.technologies || ''}
              Description: ${proj.description || ''}
            `).join('\n') : ''}
          `;
          cvSource = 'Resume Builder (saved CV)';
          console.log('✅ Using CV from savedCVs array');
        }
      }
    }
    
    // PRIORITY 3: Check user's directly uploaded CV
    if (!cvContent) {
      const user = await User.findById(req.user.id);
      
      if (user && user.cvExtractedText) {
        cvContent = user.cvExtractedText;
        cvSource = 'Dashboard (extracted text)';
        console.log('✅ Using extracted CV text from dashboard');
      } 
      else if (user && user.cvUrl) {
        // Extract text from PDF
        const pdfPath = path.join(__dirname, '..', user.cvUrl);
        if (fs.existsSync(pdfPath)) {
          const dataBuffer = fs.readFileSync(pdfPath);
          const pdfData = await pdfParse(dataBuffer);
          cvContent = pdfData.text;
          cvSource = 'Dashboard (PDF extract)';
          console.log('✅ Extracted text from uploaded PDF');
        }
      }
    }
    
    // If still no CV content, return error
    if (!cvContent || cvContent.trim().length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No CV found. Please create a CV in Resume Builder or upload one in Dashboard.',
      });
    }
    
    console.log(`📄 CV Source: ${cvSource}`);
    console.log(`📏 CV Content Length: ${cvContent.length} characters`);
    
    // Build job requirements object
    const jobRequirements = {
      title: jobTitle,
      company: companyName || 'Not specified',
      requiredSkills: requiredSkills ? requiredSkills.split(',').map(s => s.trim()) : [],
      experienceRequired: experienceRequired || 'Not specified',
      description: jobDescription || '',
    };
    
    console.log(`🎯 Job: ${jobTitle} at ${companyName || 'Unknown Company'}`);
    console.log(`📋 Required Skills: ${jobRequirements.requiredSkills.join(', ')}`);
    
    // Compare CV with job requirements using AI
    const analysis = await compareCVWithJob(cvContent, jobRequirements);
    
    // Save analysis to database
    const jobAnalysis = new JobAnalysis({
      userId: req.user.id,
      jobTitle,
      companyName,
      requiredSkills: jobRequirements.requiredSkills,
      experienceRequired,
      jobDescription,
      analysisResult: analysis,
      cvSource: cvSource, // Track where CV came from
    });
    await jobAnalysis.save();
    
    // Also save to user's lastAnalysis
    const user = await User.findById(req.user.id);
    if (user) {
      user.lastAnalysis = {
        jobTitle,
        companyName,
        analysisDate: new Date(),
        matchPercentage: analysis.matchPercentage,
        matchedSkills: analysis.matchedSkills,
        missingSkills: analysis.missingSkills,
        recommendations: analysis.recommendations,
        analysisId: jobAnalysis._id,
      };
      await user.save();
    }
    
    res.status(200).json({
      success: true,
      message: 'CV analysis completed successfully',
      data: {
        analysisId: jobAnalysis._id,
        cvSource: cvSource,
        ...analysis,
      },
    });
    
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze CV',
      error: error.message,
    });
  }
};

// Get analysis history
const getAnalysisHistory = async (req, res) => {
  try {
    const analyses = await JobAnalysis.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: analyses,
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analysis history',
    });
  }
};

// Get single analysis by ID
const getAnalysisById = async (req, res) => {
  try {
    const analysis = await JobAnalysis.findOne({ _id: req.params.id, userId: req.user.id });
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found',
      });
    }
    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analysis',
    });
  }
};

// Delete analysis
const deleteAnalysis = async (req, res) => {
  try {
    const analysis = await JobAnalysis.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'Analysis deleted successfully',
    });
  } catch (error) {
    console.error('Delete analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete analysis',
    });
  }
};

module.exports = {
  analyzeCVAgainstJob,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
};