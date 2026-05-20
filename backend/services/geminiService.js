const ApiSettings = require('../models/ApiSettings');

let cachedApiKey = null;
let lastFetchTime = null;
const CACHE_DURATION = 60000;

const getActiveApiKey = async () => {
  if (cachedApiKey && lastFetchTime && (Date.now() - lastFetchTime) < CACHE_DURATION) {
    return cachedApiKey;
  }
  
  try {
    const settings = await ApiSettings.findOne();
    if (settings && settings.geminiApiKey) {
      cachedApiKey = settings.geminiApiKey;
      lastFetchTime = Date.now();
      console.log('✅ Using API key from database');
      return cachedApiKey;
    }
  } catch (error) {
    console.log('Database not available, using env variable');
  }
  
  cachedApiKey = process.env.GEMINI_API_KEY;
  lastFetchTime = Date.now();
  return cachedApiKey;
};

// ✅ WORKING MODELS (May 2026)
const WORKING_MODELS = [
  'gemini-3.1-flash-lite-preview',
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-2.5-pro',
];

// ============ CONVERSATIONAL STATE TRACKING ============
const conversationState = new Map();

const getConversationState = (userId) => {
  if (!conversationState.has(userId)) {
    conversationState.set(userId, {
      followUpCount: 0,
      lastQuestions: [],
      userSkills: [],
      userExperience: null,
      userGoals: null,
      currentTopic: null,
      needsMoreInfo: true,
      infoCollected: {
        skillsAsked: false,
        experienceAsked: false,
        focusAsked: false,
        levelAsked: false,
      }
    });
  }
  return conversationState.get(userId);
};

const updateConversationState = (userId, updates) => {
  const state = getConversationState(userId);
  Object.assign(state, updates);
  conversationState.set(userId, state);
};

// ============ ENHANCED CHAT RESPONSE (with follow-up questions) ============
const generateChatResponse = async (userMessage, previousMessages, userContext) => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) {
      return "I'm having trouble connecting. Please check the API key.";
    }
    
    const userId = userContext.userId || 'default';
    const convState = getConversationState(userId);
    const hasCV = userContext.hasCV || (userContext.cvSkills && userContext.cvSkills.length > 0);
    
    // Build conversation history (last 8 messages, oldest first)
    const conversationHistory = previousMessages && previousMessages.length > 0
      ? previousMessages.slice(-8).map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n')
      : '';
    
    const needsGuidance = !hasCV && convState.needsMoreInfo;
    
    // System prompt with explicit conversational guidance
    let systemPrompt = `You are Career Copilot, an intelligent and proactive AI career advisor.

Current User: ${userContext.name || 'User'}
${hasCV ? `✅ User has CV - Skills: ${userContext.cvSkills?.join(', ') || 'Not specified'}` : '⚠️ User has NO CV uploaded – you MUST gather information through natural conversation.'}
Career Goal (if known): ${userContext.profile?.goalJob || 'Not specified'}
Experience Level (if known): ${userContext.profile?.experienceLevel || 'Not specified'}

CRITICAL GUIDELINES – FOLLOW THESE EXACTLY:

1. **IF USER HAS NO CV/RESUME:**
   - Act like a career coach. Ask follow-up questions before giving final advice.
   - When user mentions a job title (e.g., "I want to become a full-stack developer"), ask about:
     • What skills they already know (languages, frameworks, tools)
     • Any previous experience (internships, projects, work)
     • Their preferred focus (frontend vs backend vs both)
     • Their current learning level (beginner / intermediate / advanced)
   - Ask 1-2 questions per response – don't overwhelm the user.
   - After collecting answers (usually 3-5 exchanges), provide personalized recommendations (roadmap, skill gaps, resources).

2. **IF USER ALREADY SHARED SOME INFORMATION:**
   - Acknowledge what they told you before asking the next logical question.
   - Example: "Thanks for sharing your JavaScript and React skills. Do you have any experience with backend technologies like Node.js or databases?"

3. **RESPONSE STYLE:**
   - Be warm, professional, and encouraging.
   - Keep responses under 200 words unless a detailed plan is requested.
   - Use bullet points for lists and clear section headers.
   - End with a relevant question if more info is needed.

4. **AFTER COLLECTING ENOUGH INFO (3+ details):**
   - Provide a personalized career roadmap.
   - Identify skill gaps and suggest learning resources.
   - Offer sample projects or next steps.

${conversationHistory ? `PREVIOUS CONVERSATION:\n${conversationHistory}\n` : ''}
User's latest message: "${userMessage}"

Now, respond as Career Copilot following the above guidelines.`;

    // Try each model
    for (const model of WORKING_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 800 }
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          let aiResponse = data.candidates[0].content.parts[0].text;
          
          // Track follow-up questions
          const questionCount = (aiResponse.match(/\?/g) || []).length;
          if (questionCount >= 1) {
            updateConversationState(userId, { 
              followUpCount: convState.followUpCount + 1,
              lastQuestions: [userMessage, ...convState.lastQuestions].slice(0, 5)
            });
          }
          
          // If user has no CV and AI didn't ask any question, add a gentle follow-up
          if (!hasCV && questionCount === 0 && aiResponse.length < 300) {
            aiResponse += `\n\n---\n💡 **To give you the best career advice, could you tell me a bit more about:**\n• Your current skills or experience level\n• Any specific technologies or tools you know\n• What interests you most about this career path?`;
          }
          
          // Update state based on user message keywords (info collection)
          const lowerMsg = userMessage.toLowerCase();
          let updated = false;
          if (!convState.infoCollected.skillsAsked && (lowerMsg.includes('skill') || lowerMsg.includes('know') || lowerMsg.includes('experience with') || lowerMsg.includes('react') || lowerMsg.includes('python'))) {
            updateConversationState(userId, { infoCollected: { ...convState.infoCollected, skillsAsked: true } });
            updated = true;
          }
          if (!convState.infoCollected.experienceAsked && (lowerMsg.includes('year') || lowerMsg.includes('work') || lowerMsg.includes('job') || lowerMsg.includes('intern') || lowerMsg.includes('project'))) {
            updateConversationState(userId, { infoCollected: { ...convState.infoCollected, experienceAsked: true } });
            updated = true;
          }
          if (!convState.infoCollected.focusAsked && (lowerMsg.includes('frontend') || lowerMsg.includes('backend') || lowerMsg.includes('full stack') || lowerMsg.includes('both'))) {
            updateConversationState(userId, { infoCollected: { ...convState.infoCollected, focusAsked: true } });
            updated = true;
          }
          if (!convState.infoCollected.levelAsked && (lowerMsg.includes('beginner') || lowerMsg.includes('intermediate') || lowerMsg.includes('advanced') || lowerMsg.includes('level'))) {
            updateConversationState(userId, { infoCollected: { ...convState.infoCollected, levelAsked: true } });
            updated = true;
          }
          
          // If all info collected, set needsMoreInfo to false
          if (convState.infoCollected.skillsAsked && convState.infoCollected.experienceAsked && 
              convState.infoCollected.focusAsked && convState.infoCollected.levelAsked) {
            updateConversationState(userId, { needsMoreInfo: false });
          }
          
          return aiResponse;
        }
      } catch (err) {
        console.log(`Model ${model} failed:`, err.message);
        continue;
      }
    }
    
    return getFallbackResponse(userMessage, hasCV);
    
  } catch (error) {
    console.error('Chat error:', error);
    return getFallbackResponse(userMessage, false);
  }
};

// ============ FALLBACK RESPONSES (conversational) ============
const getFallbackResponse = (userMessage, hasCV) => {
  const lowerMsg = userMessage.toLowerCase();
  
  if (lowerMsg.includes('full-stack') || lowerMsg.includes('developer')) {
    return `**Great choice! Full-stack development is a fantastic career path.** 🚀

To give you personalized advice, could you tell me:

1. **What skills do you already know?** (e.g., HTML, CSS, JavaScript, React, Node.js, Python)
2. **Do you have any previous experience?** (internships, projects, or work)
3. **Are you more interested in frontend, backend, or both equally?**
4. **What's your current learning level?** (beginner, intermediate, advanced)

Once you share these details, I'll create a tailored learning roadmap for you! 📚`;
  }
  
  if (lowerMsg.includes('data science') || lowerMsg.includes('data scientist')) {
    return `**Data science is an exciting and high-demand field!** 📊

I'd love to help you create a personalized roadmap. Could you share:

1. **What's your math/statistics background?** (school, university, self-taught)
2. **Do you know any programming languages?** (Python, R, SQL)
3. **What interests you most about data science?** (machine learning, analytics, AI, visualization)

Your answers will help me give you the most relevant advice! 🎯`;
  }
  
  if (!hasCV) {
    return `Thanks for reaching out! I'm your AI Career Copilot. 🤖

To give you the best career advice, could you share a bit about:

• **Your background** (education, current role, or skills)
• **What career path interests you** (e.g., developer, designer, marketer, data analyst)
• **Your experience level** (beginner, intermediate, advanced)

Once I understand your situation better, I can create a personalized career roadmap just for you! 🗺️`;
  }
  
  return `I'm here to help with your career journey! 

What specific career advice would you like? I can help with:
• **Career roadmaps** for specific roles
• **Skill development** plans
• **Interview preparation**
• **Job search strategies**
• **Resume optimization**

Just let me know what you'd like to focus on! 💼`;
};

// ============ OTHER EXISTING FUNCTIONS (unchanged logic, but fully implemented) ============
const fetchCareerData = async (careerTitle, experienceLevel = 'mid-level') => {
  try {
    const titleString = typeof careerTitle === 'string' ? careerTitle : String(careerTitle || '');
    const expString = typeof experienceLevel === 'string' ? experienceLevel : 'mid-level';
    
    console.log(`📡 Fetching from Gemini for: ${titleString} at ${expString} level`);
    
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    for (const model of WORKING_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
        const requestBody = {
          contents: [{
            parts: [{
              text: `For the career "${titleString}" at the ${expString} experience level, return ONLY valid JSON:
{
  "salaryRange": "average salary in USD",
  "growthRate": "growth percentage with %",
  "requiredSkills": ["skill1","skill2","skill3","skill4","skill5"],
  "commonRoles": ["role1","role2","role3"],
  "industryTrends": "brief trend",
  "educationRequired": "education requirement"
}`
            }]
          }]
        };
        
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });
        
        if (response.ok) {
          const data = await response.json();
          const text = data.candidates[0].content.parts[0].text;
          const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
          const careerData = JSON.parse(cleanText);
          console.log(`✅ Success with model: ${model}`);
          return careerData;
        }
      } catch (err) {
        console.log(`Model ${model} failed for fetchCareerData`);
      }
    }
    throw new Error('No working model found for fetchCareerData');
  } catch (error) {
    console.error('fetchCareerData error:', error);
    throw error;
  }
};

const fetchCareerSuggestions = async (skills, experienceLevel = 'beginner') => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    for (const model of WORKING_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
        const requestBody = {
          contents: [{
            parts: [{
              text: `Based on skills: "${skills}" and experience: "${experienceLevel}", suggest careers.
Return JSON: {"interests":["a","b","c"],"goalJobs":["job1","job2","job3"],"reasoning":"text"}`
            }]
          }]
        };
        
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });
        
        if (response.ok) {
          const data = await response.json();
          const text = data.candidates[0].content.parts[0].text;
          const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
          return JSON.parse(cleanText);
        }
      } catch (err) {
        console.log(`Model ${model} failed for fetchCareerSuggestions`);
      }
    }
    return {
      interests: ["Web Development", "Data Science", "Cloud Computing"],
      goalJobs: ["Developer", "Analyst", "Engineer"],
      reasoning: "Based on your skills"
    };
  } catch (error) {
    console.error('fetchCareerSuggestions error:', error);
    return {
      interests: ["Technology", "Development", "IT"],
      goalJobs: ["Developer", "Engineer", "Analyst"],
      reasoning: "Career paths based on your skills"
    };
  }
};

const analyzeCVWithAI = async (cvText, userName) => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    console.log('Analyzing CV with AI...');
    const limitedText = cvText.substring(0, 8000);
    
    const prompt = `You are an expert career advisor. Extract ALL work experience from the following CV/resume.

CV TEXT:
${limitedText}

Return ONLY valid JSON in this exact format (no markdown, no backticks):
{
  "name": "Full name from CV",
  "skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6", "skill7", "skill8"],
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "date": "Date range",
      "achievements": ["Achievement 1", "Achievement 2", "Achievement 3"]
    }
  ],
  "interests": ["interest1", "interest2", "interest3"],
  "experienceLevel": "junior/mid/senior",
  "yearsOfExperience": 0,
  "summary": "Brief 2-sentence professional summary",
  "strengths": ["strength1", "strength2", "strength3"]
}

CRITICAL: Extract REAL company names exactly as they appear.`;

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
          console.log(`✅ CV analysis success`);
          return analysis;
        }
      } catch (err) {
        console.log(`CV analysis model error:`, err.message);
      }
    }
    
    return {
      name: userName,
      skills: ["Communication", "Problem Solving", "Teamwork"],
      experience: [],
      interests: ["Career Growth"],
      experienceLevel: "mid",
      yearsOfExperience: 3,
      summary: "Professional with diverse experience.",
      strengths: ["Communication", "Problem Solving"]
    };
  } catch (error) {
    console.error('CV analysis error:', error);
    return {
      name: userName,
      skills: ["Communication", "Problem Solving", "Teamwork"],
      experience: [],
      interests: ["Career Growth"],
      experienceLevel: "mid",
      yearsOfExperience: 3,
      summary: "Professional seeking career advancement.",
      strengths: ["Communication", "Problem Solving"]
    };
  }
};

const compareCVWithJob = async (cvText, jobRequirements) => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    const prompt = `You are an expert HR and career advisor. Compare the candidate's CV with the job requirements.

=== JOB REQUIREMENTS ===
Title: ${jobRequirements.title}
Company: ${jobRequirements.company}
Required Skills: ${jobRequirements.requiredSkills?.join(', ') || 'Not specified'}
Experience Required: ${jobRequirements.experienceRequired}
Job Description: ${jobRequirements.description?.substring(0, 1500) || 'Not specified'}

=== CANDIDATE'S CV ===
${cvText.substring(0, 5000)}

Analyze the CV against the job requirements and return ONLY valid JSON (no markdown, no backticks):
{
  "matchPercentage": 75,
  "matchedSkills": ["skill1", "skill2", "skill3"],
  "missingSkills": ["skill1", "skill2", "skill3"],
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "recommendations": [
    "Specific actionable recommendation 1",
    "Specific actionable recommendation 2",
    "Specific actionable recommendation 3"
  ],
  "summary": "Brief 2-sentence summary of the match",
  "interviewQuestions": ["Question 1", "Question 2", "Question 3"]
}

Be specific, actionable, and honest.`;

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
          console.log(`✅ CV comparison success`);
          return analysis;
        }
      } catch (err) {
        console.log(`Comparison model failed:`, err.message);
      }
    }
    
    return {
      matchPercentage: 50,
      matchedSkills: [],
      missingSkills: ["Unable to extract skills"],
      strengths: ["CV uploaded"],
      weaknesses: ["Insufficient data"],
      recommendations: ["Please upload a detailed CV", "Add more specific achievements"],
      summary: "CV analysis incomplete. Please provide more detailed CV.",
      interviewQuestions: ["Tell me about yourself", "Why do you want this job?"]
    };
  } catch (error) {
    console.error('Comparison error:', error);
    throw error;
  }
};

const generateJobDescriptionWithAI = async (jobTitle, companyName, userInputText, userName) => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    console.log('Generating job description from user input...');
    
    const prompt = `You are an expert career advisor and professional resume writer.

USER'S RAW INPUT:
"${userInputText || 'No specific experience provided'}"

TARGET JOB TITLE: ${jobTitle}
TARGET COMPANY: ${companyName || 'Target Company'}
CANDIDATE NAME: ${userName || 'Candidate'}

INSTRUCTIONS:
1. Analyze the user's raw input above carefully
2. Extract ALL mentioned companies, years of experience, skills, and achievements
3. Rewrite the job description in professional, polished language
4. Use "I" statements (first person)
5. DO NOT add fake companies or experiences not mentioned
6. DO NOT change years of experience
7. Preserve all specific metrics and achievements

Return ONLY this format:

**Role Overview:**
[Professional summary using user's actual companies and experience]

**Key Responsibilities:**
• [Responsibility 1 based on user's actual skills]
• [Responsibility 2]
• [Responsibility 3]
• [Responsibility 4]
• [Responsibility 5]

**Required Qualifications:**
• [Years of experience from user input]
• [Experience at companies mentioned by user]
• [Skills mentioned by user]
• [Relevant achievements]

**Preferred Skills:**
• [Skill 1]
• [Skill 2]
• [Skill 3]`;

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
          const generatedText = data.candidates[0].content.parts[0].text;
          console.log(`✅ Job description generated`);
          return generatedText;
        }
      } catch (err) {
        console.log(`Model ${model} failed:`, err.message);
      }
    }
    
    throw new Error('All models failed');
  } catch (error) {
    console.error('Generate job description error:', error);
    return `**Role Overview:**
Based on my experience: ${userInputText?.substring(0, 200) || 'Professional experience'}

**Key Responsibilities:**
• Lead technical initiatives
• Collaborate with cross-functional teams
• Drive project success
• Deliver high-quality solutions
• Mentor team members

**Required Qualifications:**
• Relevant experience
• Technical skills
• Problem-solving abilities
• Team collaboration

**Preferred Skills:**
• Continuous learning
• Adaptability
• Communication skills`;
  }
};

const generateTailoredResumeWithAI = async (cvText, jobDescription, jobTitle, companyName) => {
  try {
    const API_KEY = await getActiveApiKey();
    if (!API_KEY) throw new Error('No API key configured');
    
    const jobDescSummary = jobDescription.substring(0, 2000);
    
    const prompt = `You are an expert resume writer. Tailor the candidate's CV to match this job description.

JOB TITLE: ${jobTitle || 'Target Position'}
COMPANY: ${companyName || 'Target Company'}

JOB DESCRIPTION:
${jobDescSummary}

CANDIDATE'S CV:
${cvText.substring(0, 4000)}

Return ONLY valid JSON:
{
  "summary": "Tailored professional summary",
  "skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6"],
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "date": "Date Range",
      "achievements": ["Achievement 1", "Achievement 2", "Achievement 3"]
    }
  ],
  "education": {"degree": "Degree", "institution": "University", "year": "Year"},
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "atsScore": 85,
  "improvementTips": ["Tip 1", "Tip 2", "Tip 3"]
}`;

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
          const tailoredData = JSON.parse(cleanText);
          console.log(`✅ Resume tailoring success`);
          return tailoredData;
        }
      } catch (err) {
        console.log(`Resume model failed:`, err.message);
      }
    }
    
    return {
      summary: `Experienced professional seeking ${jobTitle || 'new'} opportunity.`,
      skills: ["Communication", "Teamwork", "Problem Solving", "Leadership", "Project Management"],
      experience: [],
      education: { degree: "Bachelor's Degree", institution: "University", year: "2020" },
      keywords: ["Leadership", "Management", "Communication"],
      atsScore: 75,
      improvementTips: ["Add quantifiable achievements", "Include keywords from job description"]
    };
  } catch (error) {
    console.error('Resume tailoring error:', error);
    throw error;
  }
};

module.exports = { 
  fetchCareerData,
  fetchCareerSuggestions,
  generateChatResponse,
  analyzeCVWithAI,
  generateJobDescriptionWithAI,
  generateTailoredResumeWithAI,
  compareCVWithJob,
  getActiveApiKey,
  WORKING_MODELS,
  getConversationState,
  updateConversationState
};