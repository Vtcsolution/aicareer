const fs = require('fs');
const pdfParse = require('pdf-parse');
const { getActiveApiKey, WORKING_MODELS } = require('./geminiService');

const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('Failed to extract text from PDF');
  }
};

const analyzeCVWithAI = async (cvText, userProfile = {}) => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    const prompt = `Analyze this CV/Resume and provide a comprehensive career analysis.

CV TEXT:
${cvText.substring(0, 15000)}

Based on the CV above, return ONLY valid JSON (no markdown, no backticks) with this exact structure:

{
  "extractedSkills": ["skill1", "skill2", "skill3", ...],
  "experience_years": number,
  "current_role": "detected current job title",
  "strengths": ["strength1", "strength2", ...],
  "weaknesses_gaps": ["gap1", "gap2", ...],
  "recommended_careers": [
    {
      "title": "Career title",
      "match_percentage": 85,
      "reason": "Why this career matches",
      "missing_skills": ["skill1", "skill2"],
      "salary_range": "$XX,XXX - $XX,XXX",
      "growth_rate": "XX%"
    }
  ],
  "learning_path": {
    "immediate": ["skill to learn now"],
    "short_term": ["skill for 3-6 months"],
    "long_term": ["skill for 1+ years"]
  },
  "certifications": ["recommended certification1", "certification2"],
  "summary": "Brief summary of the candidate's profile"
}

Be realistic and specific. Use real market data.`;

    for (const model of WORKING_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        
        if (response.ok) {
          const data = await response.json();
          const text = data.candidates[0].content.parts[0].text;
          const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
          const analysis = JSON.parse(cleanText);
          console.log('✅ CV Analysis complete');
          return analysis;
        }
      } catch (err) {
        console.log(`Model ${model} failed for CV analysis`);
      }
    }
    throw new Error('All models failed for CV analysis');
  } catch (error) {
    console.error('CV Analysis error:', error);
    throw error;
  }
};

module.exports = { extractTextFromPDF, analyzeCVWithAI };