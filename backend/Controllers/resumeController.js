
const mongoose = require('mongoose');
const Resume = require('../models/Resume');
const User = require('../models/User');
const { generateTailoredResumeWithAI, generateJobDescriptionWithAI, analyzeCVWithAI } = require('../services/geminiService');
const fs = require('fs');
const path = require('path');
const pdf = require('html-pdf');
const puppeteer = require('puppeteer');
const { getActiveApiKey, WORKING_MODELS } = require('../services/geminiService');

// Generate job description
const generateJobDescription = async (req, res) => {
  try {
    const { jobTitle, companyName, userInputText, userName } = req.body;
    
    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Job title is required',
      });
    }
    
    if (!userInputText || userInputText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Please provide more details about your experience (at least 20 characters)',
      });
    }
    
    console.log(`Generating job description for: ${jobTitle}`);
    console.log(`User input length: ${userInputText.length}`);
    
    const description = await generateJobDescriptionWithAI(
      jobTitle, 
      companyName, 
      userInputText, 
      userName
    );
    
    res.status(200).json({
      success: true,
      description: description,
    });
  } catch (error) {
    console.error('Generate description error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate description',
      error: error.message,
    });
  }
};

// Generate tailored resume based on CV and job description
const generateTailoredResume = async (req, res) => {
  try {
    const { jobDescription, jobTitle, companyName } = req.body;
    
    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: 'Job description is required',
      });
    }
    
    // Get user's CV data
    const user = await User.findById(req.user.id);
    if (!user || !user.cvUrl) {
      return res.status(404).json({
        success: false,
        message: 'Please upload your CV first',
      });
    }
    
    // Get extracted CV text
    let cvText = user.cvExtractedText;
    
    if (!cvText) {
      // Read CV file if not extracted
      const pdfParse = require('pdf-parse');
      const pdfPath = path.join(__dirname, '..', user.cvUrl);
      if (fs.existsSync(pdfPath)) {
        const dataBuffer = fs.readFileSync(pdfPath);
        const pdfData = await pdfParse(dataBuffer);
        cvText = pdfData.text;
      }
    }
    
    // Generate tailored resume using AI
    const tailoredContent = await generateTailoredResumeWithAI(cvText, jobDescription, jobTitle, companyName);
    
    // Create resume record
    const resume = new Resume({
      userId: req.user.id,
      jobTitle: jobTitle || 'Target Position',
      companyName: companyName || 'Target Company',
      jobDescription: jobDescription,
      tailoredContent: tailoredContent,
      originalCV: user.cvUrl,
    });
    
    await resume.save();
    
    res.status(200).json({
      success: true,
      message: 'Resume tailored successfully',
      data: {
        resumeId: resume._id,
        tailoredContent: tailoredContent,
      },
    });
    
  } catch (error) {
    console.error('Generate resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate tailored resume',
      error: error.message,
    });
  }
};

// Analyze CV and store experience
const analyzeCV = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.cvUrl) {
      return res.status(404).json({
        success: false,
        message: 'No CV found. Please upload a CV first.',
      });
    }
    
    const pdfParse = require('pdf-parse');
    
    const pdfPath = path.join(__dirname, '..', user.cvUrl);
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({
        success: false,
        message: 'CV file not found',
      });
    }
    
    const dataBuffer = fs.readFileSync(pdfPath);
    const pdfData = await pdfParse(dataBuffer);
    const extractedText = pdfData.text;
    
    const analysis = await analyzeCVWithAI(extractedText, user.name);
    
    // Store ALL extracted data including experience
    user.cvSkills = analysis.skills || [];
    user.cvExtractedText = extractedText.substring(0, 5000);
    user.cvAnalyzed = true;
    user.cvExperience = analysis.experience || [];
    user.cvSummary = analysis.summary || '';
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'CV analysis complete',
      data: {
        skills: analysis.skills,
        experience: analysis.experience,
        summary: analysis.summary,
        interests: analysis.interests,
        experienceLevel: analysis.experienceLevel,
        yearsOfExperience: analysis.yearsOfExperience,
        strengths: analysis.strengths,
      },
    });
  } catch (error) {
    console.error('CV analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze CV',
      error: error.message,
    });
  }
};

// Get all resumes for a user
const getUserResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: resumes,
    });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get resumes',
    });
  }
};

// Save resume file (PDF) to backend and create CV copy
const saveResumeFile = async (req, res) => {
  try {
    const { resumeId, htmlContent, template, jobTitle } = req.body;
    
    if (!resumeId || !htmlContent) {
      return res.status(400).json({
        success: false,
        message: 'Resume ID and HTML content are required',
      });
    }
    
    // Create directories if not exists
    const resumesDir = path.join(__dirname, '..', 'uploads', 'resumes');
    const cvsDir = path.join(__dirname, '..', 'uploads', 'cvs');
    
    if (!fs.existsSync(resumesDir)) {
      fs.mkdirSync(resumesDir, { recursive: true });
    }
    if (!fs.existsSync(cvsDir)) {
      fs.mkdirSync(cvsDir, { recursive: true });
    }
    
    // Generate PDF from HTML using puppeteer
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    // Generate PDF filename
    const timestamp = Date.now();
    const safeJobTitle = (jobTitle || 'resume').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const pdfFilename = `resume_${req.user.id}_${resumeId}_${timestamp}.pdf`;
    const pdfPath = path.join(resumesDir, pdfFilename);
    
    // Save PDF
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });
    
    await browser.close();
    
    // ALSO CREATE A COPY IN UPLOADS/CVS FOLDER
    const cvCopyFilename = `cv_${req.user.id}_${safeJobTitle}_${timestamp}.pdf`;
    const cvCopyPath = path.join(cvsDir, cvCopyFilename);
    fs.copyFileSync(pdfPath, cvCopyPath);
    
    // Update resume record with file paths
    const resume = await Resume.findById(resumeId);
    if (resume) {
      resume.tailoredResume = `/uploads/resumes/${pdfFilename}`;
      resume.tailoredResumePath = pdfPath;
      resume.template = template || resume.template;
      await resume.save();
    }
    
    // Also save to user's CVs array for dashboard display
    const user = await User.findById(req.user.id);
    if (user) {
      if (!user.savedCVs) user.savedCVs = [];
      user.savedCVs.push({
        filename: cvCopyFilename,
        originalName: `Tailored_Resume_${jobTitle || 'CV'}.pdf`,
        path: `/uploads/cvs/${cvCopyFilename}`,
        uploadedAt: new Date(),
        size: fs.statSync(pdfPath).size,
        isTailoredResume: true,
        forJobTitle: jobTitle,
        resumeId: resumeId
      });
      await user.save();
    }
    
    res.status(200).json({
      success: true,
      message: 'Resume saved successfully as PDF',
      fileUrl: `/uploads/resumes/${pdfFilename}`,
      cvCopyUrl: `/uploads/cvs/${cvCopyFilename}`,
    });
  } catch (error) {
    console.error('Save resume file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save resume file',
      error: error.message,
    });
  }
};

// Get resume file for download
const downloadResumeFile = async (req, res) => {
  try {
    const { id } = req.params;
    const resume = await Resume.findOne({ _id: id, userId: req.user.id });
    
    if (!resume || !resume.tailoredResumePath) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found',
      });
    }
    
    if (fs.existsSync(resume.tailoredResumePath)) {
      res.download(resume.tailoredResumePath);
    } else {
      res.status(404).json({
        success: false,
        message: 'File not found on server',
      });
    }
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download resume',
    });
  }
};

// Get single resume by ID
const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: resume,
    });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get resume',
    });
  }
};

// Delete resume
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    
    // Also remove from user's savedCVs
    if (resume) {
      const user = await User.findById(req.user.id);
      if (user && user.savedCVs) {
        user.savedCVs = user.savedCVs.filter(cv => cv.resumeId !== req.params.id);
        await user.save();
      }
    }
    
    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resume',
    });
  }
};

// Add to existing resumeController.js

// Save user-created CV
const saveUserCV = async (req, res) => {
  try {
    const { htmlContent, template, formData } = req.body;
    
    if (!htmlContent) {
      return res.status(400).json({
        success: false,
        message: 'CV content is required',
      });
    }
    
    // Create directories
    const cvsDir = path.join(__dirname, '..', 'uploads', 'cvs');
    if (!fs.existsSync(cvsDir)) {
      fs.mkdirSync(cvsDir, { recursive: true });
    }
    
    const timestamp = Date.now();
    const safeName = (formData.fullName || 'resume').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const pdfFilename = `cv_${req.user.id}_${safeName}_${timestamp}.pdf`;
    const pdfPath = path.join(cvsDir, pdfFilename);
    
    // Generate PDF from HTML using puppeteer
    let browser;
    try {
      browser = await puppeteer.launch({ 
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
      });
      
      await browser.close();
      console.log('✅ PDF generated successfully:', pdfFilename);
    } catch (pdfError) {
      console.error('PDF generation error:', pdfError);
      // Continue without PDF - we'll still save the data
    }
    
    // Save to user's savedCVs array
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    if (!user.savedCVs) user.savedCVs = [];
    
    const newCV = {
      _id: new mongoose.Types.ObjectId(),
      filename: pdfFilename,
      originalName: `${formData.fullName || 'Resume'}_CV.pdf`,
      path: fs.existsSync(pdfPath) ? `/uploads/cvs/${pdfFilename}` : null,
      uploadedAt: new Date(),
      size: fs.existsSync(pdfPath) ? fs.statSync(pdfPath).size : 0,
      isTailoredResume: false,
      formData: {
        fullName: formData.fullName || user.name,
        email: formData.email || user.email,
        phone: formData.phone || user.phone,
        location: formData.location || user.location,
        linkedin: formData.linkedin || '',
        portfolio: formData.portfolio || '',
        summary: formData.summary || '',
        skills: formData.skills || [],
        experiences: formData.experiences || [],
        education: formData.education || [],
        certifications: formData.certifications || [],
        languages: formData.languages || [],
        projects: formData.projects || [],
      },
      template: template || 'modern',
    };
    
    user.savedCVs.push(newCV);
    
    // Update user's main profile (skip email to avoid duplicate key error)
    if (formData.fullName) user.name = formData.fullName;
    if (formData.phone) user.phone = formData.phone;
    if (formData.location) user.location = formData.location;
    
    // Update skills if provided
    if (formData.skills && formData.skills.length > 0) {
      user.cvSkills = formData.skills.filter(s => s && s.trim());
    }
    
    // Update summary if provided
    if (formData.summary) {
      user.cvExtractedText = formData.summary;
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'CV saved successfully',
      fileUrl: newCV.path,
      cvId: newCV._id,
    });
    
  } catch (error) {
    console.error('Save CV error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save CV',
      error: error.message,
    });
  }
};
// Get user's saved CVs
const getUserCVs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    const savedCVs = user.savedCVs || [];
    
    // Sort by most recent first
    savedCVs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    
    res.status(200).json({
      success: true,
      data: savedCVs,
    });
  } catch (error) {
    console.error('Get CVs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get CVs',
      error: error.message,
    });
  }
};

// Delete CV
// Delete CV
const deleteCV = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    // Find the CV by _id (which is an ObjectId)
    const cvIndex = user.savedCVs.findIndex(cv => cv._id.toString() === id);
    if (cvIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'CV not found',
      });
    }
    
    // Delete file from disk if exists
    if (user.savedCVs[cvIndex].path) {
      const cvPath = path.join(__dirname, '..', user.savedCVs[cvIndex].path);
      if (fs.existsSync(cvPath)) {
        fs.unlinkSync(cvPath);
      }
    }
    
    user.savedCVs.splice(cvIndex, 1);
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'CV deleted successfully',
    });
  } catch (error) {
    console.error('Delete CV error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete CV',
      error: error.message,
    });
  }
};

// Generate AI summary based on skills and experience
// Generate AI summary based on skills and experience
const generateAISummary = async (req, res) => {
  try {
    const { skills, experience, currentRole } = req.body;
    
    // Import inside function to avoid circular dependencies
    const { getActiveApiKey, WORKING_MODELS } = require('../services/geminiService');
    
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'AI service unavailable - No API key configured',
      });
    }
    
    const prompt = `Generate a professional resume summary based on:
- Skills: ${skills || 'Not specified'}
- Experience: ${experience || 'Not specified'}
- Current/Desired Role: ${currentRole || 'Not specified'}

Write a compelling 2-3 sentence professional summary that highlights strengths and career goals. Be concise and impactful.`;

    console.log('Generating AI summary with prompt:', prompt.substring(0, 200));

    for (const model of WORKING_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          const summary = data.candidates[0].content.parts[0].text;
          console.log(`✅ AI Summary generated successfully using model: ${model}`);
          return res.status(200).json({
            success: true,
            summary: summary.trim(),
          });
        } else {
          const errorText = await response.text();
          console.log(`Model ${model} failed with status: ${response.status}`, errorText);
        }
      } catch (err) {
        console.log(`Model ${model} error:`, err.message);
        continue;
      }
    }
    
    // Fallback response if all models fail
    const fallbackSummary = `Experienced professional with expertise in ${skills || 'various technologies'}. ${experience ? `Background includes ${experience}.` : ''} Passionate about delivering high-quality solutions and continuous learning. Seeking opportunities to leverage technical skills and drive business impact.`;
    
    res.status(200).json({
      success: true,
      summary: fallbackSummary,
      note: 'Using fallback summary (AI service temporarily unavailable)',
    });
    
  } catch (error) {
    console.error('Generate summary error:', error);
    // Return a fallback summary instead of error
    res.status(200).json({
      success: true,
      summary: "Experienced professional with a strong background in software development. Proven track record of delivering high-quality solutions and driving team success. Passionate about technology and continuous learning.",
      note: 'Using fallback summary due to AI service error',
    });
  }
};

// Update module.exports
module.exports = {
  generateTailoredResume,
  getUserResumes,
  getResumeById,
  deleteResume,
  generateJobDescription,
  saveResumeFile,
  downloadResumeFile,
  analyzeCV,
  saveUserCV,      // ADD THIS
  getUserCVs,      // ADD THIS
  deleteCV,        // ADD THIS
  generateAISummary, // ADD THIS
};