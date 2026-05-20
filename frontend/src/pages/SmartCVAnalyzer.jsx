// frontend/src/pages/SmartCVAnalyzer.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/authApi';
import { analysisAPI } from '../services/analysisApi';
import { resumeAPI } from '../services/resumeApi';
import {
  FileText,
  Briefcase,
  Building,
  Code2,
  Clock,
  FileCheck,
  Sparkles,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  ChevronRight,
  Download,
  MessageCircle,
  History,
  Loader2,
  Target,
  Shield,
  Award,
  BookOpen,
  Lightbulb,
  BarChart3,
  Star,
  Zap,
  RefreshCw
} from 'lucide-react';

const SmartCVAnalyzer = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [userCV, setUserCV] = useState(null);
  const [savedCVs, setSavedCVs] = useState([]);
  const [selectedSavedCV, setSelectedSavedCV] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analysisId, setAnalysisId] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('analyze');
  const [showHistory, setShowHistory] = useState(false);
  const [formData, setFormData] = useState({
    jobTitle: '',
    companyName: '',
    requiredSkills: '',
    experienceRequired: '',
    jobDescription: '',
  });

  useEffect(() => {
    if (!authAPI.isAuthenticated()) {
      navigate('/login');
      return;
    }
    fetchUserCV();
    fetchSavedCVs();
    fetchHistory();
  }, [navigate]);

  const fetchUserCV = async () => {
    try {
      const response = await analysisAPI.getUserCV();
      if (response.data.success && response.data.user) {
        setUserCV(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching user CV:', error);
    }
  };

  const fetchSavedCVs = async () => {
    try {
      const response = await resumeAPI.getUserCVs();
      if (response.data.success && response.data.data.length > 0) {
        setSavedCVs(response.data.data);
        setSelectedSavedCV(response.data.data[0]);
      }
    } catch (error) {
      console.error('Error fetching saved CVs:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await analysisAPI.getHistory();
      if (response.data.success) {
        setHistory(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const hasCVUploaded = () => {
    if (userCV && (userCV.cvUrl || userCV.cvFileName)) return true;
    if (savedCVs && savedCVs.length > 0) return true;
    return false;
  };

  const getCVTextForAnalysis = () => {
    if (selectedSavedCV && selectedSavedCV.formData) {
      const fd = selectedSavedCV.formData;
      return `
        Name: ${fd.fullName || ''}
        Email: ${fd.email || ''}
        Phone: ${fd.phone || ''}
        Location: ${fd.location || ''}
        Professional Summary: ${fd.summary || ''}
        Skills: ${fd.skills ? fd.skills.join(', ') : ''}
        Experience: ${fd.experiences ? fd.experiences.map(e => `${e.title} at ${e.company} (${e.startDate}-${e.endDate})`).join('; ') : ''}
        Education: ${fd.education ? fd.education.map(e => `${e.degree} from ${e.institution}`).join('; ') : ''}
        Certifications: ${fd.certifications ? fd.certifications.join(', ') : ''}
        Languages: ${fd.languages ? fd.languages.join(', ') : ''}
      `;
    }
    if (userCV && userCV.cvExtractedText) return userCV.cvExtractedText;
    if (userCV && userCV.cvSkills && userCV.cvSkills.length > 0) return `Skills: ${userCV.cvSkills.join(', ')}`;
    return null;
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    
    if (!formData.jobTitle.trim()) {
      alert('Please enter a job title');
      return;
    }
    
    if (!hasCVUploaded()) {
      alert('No CV found. Please create a CV in Resume Builder first.');
      navigate('/resume-builder');
      return;
    }
    
    setAnalyzing(true);
    try {
      let cvText = null;
      if (selectedSavedCV && selectedSavedCV.formData) {
        const fd = selectedSavedCV.formData;
        cvText = `
          Name: ${fd.fullName || ''}
          Email: ${fd.email || ''}
          Phone: ${fd.phone || ''}
          Location: ${fd.location || ''}
          Professional Summary: ${fd.summary || ''}
          Skills: ${fd.skills ? fd.skills.join(', ') : ''}
          Experience: ${fd.experiences ? fd.experiences.map(e => `${e.title} at ${e.company} (${e.startDate}-${e.endDate})`).join('; ') : ''}
          Education: ${fd.education ? fd.education.map(e => `${e.degree} from ${e.institution}`).join('; ') : ''}
        `;
      }
      
      const requestData = {
        jobTitle: formData.jobTitle,
        companyName: formData.companyName,
        requiredSkills: formData.requiredSkills,
        experienceRequired: formData.experienceRequired,
        jobDescription: formData.jobDescription,
        cvText: cvText,
      };
      
      const response = await analysisAPI.analyzeCV(requestData);
      
      if (response.data.success) {
        setAnalysis(response.data.data);
        setAnalysisId(response.data.data.analysisId);
        await fetchHistory();
      }
    } catch (error) {
      console.error('Analysis error:', error);
      alert(error.response?.data?.message || 'Failed to analyze CV');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleChatWithAI = () => {
    if (!analysis) {
      alert('Please analyze your CV first');
      return;
    }
    
    localStorage.setItem('cvAnalysisContext', JSON.stringify({
      jobTitle: formData.jobTitle,
      companyName: formData.companyName,
      matchPercentage: analysis.matchPercentage,
      matchedSkills: analysis.matchedSkills,
      missingSkills: analysis.missingSkills,
      recommendations: analysis.recommendations,
      interviewQuestions: analysis.interviewQuestions,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      analysisId: analysisId,
      fromAnalyzer: true,
      timestamp: new Date().toISOString(),
    }));
    
    navigate('/chat');
  };

  const loadPreviousAnalysis = (item) => {
    setFormData({
      jobTitle: item.jobTitle,
      companyName: item.companyName || '',
      requiredSkills: item.requiredSkills?.join(', ') || '',
      experienceRequired: item.experienceRequired || '',
      jobDescription: item.jobDescription || '',
    });
    setAnalysis(item.analysisResult);
    setAnalysisId(item._id);
    setActiveTab('results');
  };

  const downloadReport = () => {
    if (!analysis) return;
    
    const reportContent = `
CV ANALYSIS REPORT
==================
Job Title: ${formData.jobTitle}
Company: ${formData.companyName || 'Not specified'}
Analysis Date: ${new Date().toLocaleString()}

MATCH SCORE: ${analysis.matchPercentage}%

SKILLS YOU HAVE (${analysis.matchedSkills?.length || 0}):
${analysis.matchedSkills?.map(s => `  • ${s}`).join('\n') || '  None'}

SKILLS TO DEVELOP (${analysis.missingSkills?.length || 0}):
${analysis.missingSkills?.map(s => `  • ${s}`).join('\n') || '  None'}

STRENGTHS:
${analysis.strengths?.map(s => `  • ${s}`).join('\n') || '  None identified'}

AREAS FOR IMPROVEMENT:
${analysis.weaknesses?.map(w => `  • ${w}`).join('\n') || '  None identified'}

AI RECOMMENDATIONS:
${analysis.recommendations?.map((r, i) => `${i + 1}. ${r}`).join('\n') || '  No recommendations'}

SUMMARY:
${analysis.summary || 'No summary available'}

INTERVIEW QUESTIONS:
${analysis.interviewQuestions?.map((q, i) => `${i + 1}. ${q}`).join('\n') || '  No questions available'}

Generated by Career Copilot AI
    `;
    
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CV_Analysis_${formData.jobTitle.replace(/\s/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isCVReady = hasCVUploaded();
  const getMatchColor = (percentage) => {
    if (percentage >= 70) return 'emerald';
    if (percentage >= 50) return 'amber';
    return 'red';
  };

  const getMatchIcon = (percentage) => {
    if (percentage >= 70) return <CheckCircle className="w-6 h-6" />;
    if (percentage >= 50) return <AlertCircle className="w-6 h-6" />;
    return <XCircle className="w-6 h-6" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8 reveal-on-scroll">
          <div className="inline-flex items-center gap-2 bg-indigo-100 rounded-full px-4 py-1.5 mb-4">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-medium text-indigo-700">AI-Powered CV Analysis</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">
            Smart CV Analyzer
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Compare your CV with job requirements and get AI-powered feedback to improve your chances
          </p>
        </div>

        {/* CV Selection Section */}
        {savedCVs.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 mb-6 reveal-on-scroll">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <span className="text-blue-700 font-medium text-sm">Select CV to Analyze:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {savedCVs.map((cv) => (
                  <button
                    key={cv._id}
                    onClick={() => setSelectedSavedCV(cv)}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-all duration-200 ${
                      selectedSavedCV?._id === cv._id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'
                    }`}
                  >
                    {cv.originalName?.length > 20 ? cv.originalName.substring(0, 20) + '...' : cv.originalName || 'My CV'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CV Status Alert */}
        {!isCVReady ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 reveal-on-scroll">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <p className="text-amber-700 text-sm flex-1">
                No CV found. Please 
                <button onClick={() => navigate('/resume-builder')} className="underline font-medium mx-1 hover:text-amber-800">create a CV in Resume Builder</button>
                or upload one in 
                <button onClick={() => navigate('/dashboard')} className="underline font-medium mx-1 hover:text-amber-800">Dashboard</button>
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 reveal-on-scroll">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <p className="text-emerald-700 text-sm flex-1">
                CV is ready for analysis!
                {selectedSavedCV && <span className="text-xs ml-2 opacity-75">Using: {selectedSavedCV.originalName}</span>}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('analyze')}
            className={`px-4 py-2 text-sm font-medium transition-all relative ${
              activeTab === 'analyze'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Target className="w-4 h-4 inline mr-2" />
            Analyze CV
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`px-4 py-2 text-sm font-medium transition-all relative ${
              activeTab === 'results' && analysis
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-slate-500 hover:text-slate-700'
            } ${!analysis && 'opacity-50 cursor-not-allowed'}`}
            disabled={!analysis}
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            Results
          </button>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`px-4 py-2 text-sm font-medium transition-all relative text-slate-500 hover:text-slate-700`}
          >
            <History className="w-4 h-4 inline mr-2" />
            History ({history.length})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Job Requirements Form */}
          <div className={`${activeTab === 'analyze' ? 'block' : 'hidden lg:block'} reveal-on-scroll`}>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-50 to-white px-6 py-4 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                  Job Requirements
                </h2>
                <p className="text-xs text-slate-500 mt-1">Enter the job details to analyze against your CV</p>
              </div>
              
              <form onSubmit={handleAnalyze} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({...formData, jobTitle: e.target.value})}
                    placeholder="e.g., Senior Frontend Developer"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                    placeholder="e.g., Google, Microsoft"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Required Skills</label>
                  <input
                    type="text"
                    value={formData.requiredSkills}
                    onChange={(e) => setFormData({...formData, requiredSkills: e.target.value})}
                    placeholder="React, Node.js, Python, SQL, AWS"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                  <p className="text-xs text-slate-400 mt-1">Comma-separated list of required skills</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Experience Required</label>
                  <input
                    type="text"
                    value={formData.experienceRequired}
                    onChange={(e) => setFormData({...formData, experienceRequired: e.target.value})}
                    placeholder="5+ years"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Job Description</label>
                  <textarea
                    value={formData.jobDescription}
                    onChange={(e) => setFormData({...formData, jobDescription: e.target.value})}
                    rows={4}
                    placeholder="Paste the full job description here..."
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={analyzing || !isCVReady}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-600 transition-all duration-300 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Analyze My CV
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
          
          {/* Right Column - Analysis Results */}
          <div className={`${activeTab === 'results' ? 'block' : 'block'} reveal-on-scroll`}>
            {analysis ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fadeIn">
                {/* Score Header */}
                <div className="bg-gradient-to-r from-slate-50 to-white px-6 py-5 border-b border-slate-100">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-indigo-600" />
                        Analysis Results
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        {formData.jobTitle} {formData.companyName && `at ${formData.companyName}`}
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-${getMatchColor(analysis.matchPercentage)}-50`}>
                      {getMatchIcon(analysis.matchPercentage)}
                      <span className={`text-2xl font-bold text-${getMatchColor(analysis.matchPercentage)}-600`}>
                        {analysis.matchPercentage}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">Match Score</span>
                      <span className={`font-medium text-${getMatchColor(analysis.matchPercentage)}-600`}>
                        {analysis.matchPercentage}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                      <div 
                        className={`bg-${getMatchColor(analysis.matchPercentage)}-500 h-2.5 rounded-full transition-all duration-700`}
                        style={{ width: `${analysis.matchPercentage}%` }}
                      />
                    </div>
                  </div>
                  
                  {/* Skills Comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.matchedSkills && analysis.matchedSkills.length > 0 && (
                      <div className="bg-emerald-50 rounded-xl p-4">
                        <h3 className="font-semibold text-emerald-700 mb-2 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4" />
                          Skills You Have ({analysis.matchedSkills.length})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {analysis.matchedSkills.slice(0, 8).map((skill, idx) => (
                            <span key={idx} className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-lg text-xs font-medium">{skill}</span>
                          ))}
                          {analysis.matchedSkills.length > 8 && (
                            <span className="text-xs text-emerald-500">+{analysis.matchedSkills.length - 8} more</span>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {analysis.missingSkills && analysis.missingSkills.length > 0 && (
                      <div className="bg-amber-50 rounded-xl p-4">
                        <h3 className="font-semibold text-amber-700 mb-2 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          Skills to Develop ({analysis.missingSkills.length})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {analysis.missingSkills.slice(0, 8).map((skill, idx) => (
                            <span key={idx} className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-lg text-xs font-medium">{skill}</span>
                          ))}
                          {analysis.missingSkills.length > 8 && (
                            <span className="text-xs text-amber-500">+{analysis.missingSkills.length - 8} more</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Strengths & Weaknesses */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.strengths && analysis.strengths.length > 0 && (
                      <div className="bg-blue-50 rounded-xl p-4">
                        <h3 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                          <Star className="w-4 h-4" />
                          Strengths
                        </h3>
                        <ul className="space-y-1">
                          {analysis.strengths.slice(0, 4).map((strength, idx) => (
                            <li key={idx} className="text-sm text-blue-600 flex items-start gap-2">
                              <span className="text-blue-400">•</span> {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {analysis.weaknesses && analysis.weaknesses.length > 0 && (
                      <div className="bg-rose-50 rounded-xl p-4">
                        <h3 className="font-semibold text-rose-700 mb-2 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          Areas for Improvement
                        </h3>
                        <ul className="space-y-1">
                          {analysis.weaknesses.slice(0, 4).map((weakness, idx) => (
                            <li key={idx} className="text-sm text-rose-600 flex items-start gap-2">
                              <span className="text-rose-400">•</span> {weakness}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  
                  {/* AI Recommendations */}
                  {analysis.recommendations && analysis.recommendations.length > 0 && (
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-5">
                      <h3 className="font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                        <Lightbulb className="w-5 h-5" />
                        AI Recommendations
                      </h3>
                      <ul className="space-y-2">
                        {analysis.recommendations.map((rec, idx) => (
                          <li key={idx} className="text-sm text-indigo-700 flex items-start gap-2">
                            <span className="text-indigo-400 mt-0.5">✓</span> {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Summary */}
                  {analysis.summary && (
                    <div className="bg-slate-50 rounded-xl p-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{analysis.summary}</p>
                    </div>
                  )}
                  
                  {/* Interview Questions Preview */}
                  {analysis.interviewQuestions && analysis.interviewQuestions.length > 0 && (
                    <div className="border border-slate-100 rounded-xl p-4">
                      <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                        <MessageCircle className="w-4 h-4 text-indigo-600" />
                        Sample Interview Questions
                      </h3>
                      <ul className="space-y-1">
                        {analysis.interviewQuestions.slice(0, 3).map((q, idx) => (
                          <li key={idx} className="text-sm text-slate-600 flex items-start gap-2">
                            <span className="text-indigo-400">{idx + 1}.</span> {q}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={handleChatWithAI}
                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl hover:from-purple-700 hover:to-purple-600 transition-all flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Chat with AI Coach
                    </button>
                    <button
                      onClick={downloadReport}
                      className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download Report
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Target className="w-10 h-10 text-indigo-500" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">Ready to Analyze</h3>
                <p className="text-slate-500 text-sm max-w-sm mx-auto">
                  Enter job requirements and click "Analyze My CV" to get AI-powered feedback on your resume
                </p>
                <button
                  onClick={() => setActiveTab('analyze')}
                  className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Start Analysis
                </button>
              </div>
            )}
          </div>
        </div>

        {/* History Panel */}
        {showHistory && history.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-slideDown">
            <div className="bg-gradient-to-r from-slate-50 to-white px-6 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                Previous Analyses
              </h3>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {history.slice(0, 6).map((item) => (
                  <button
                    key={item._id}
                    onClick={() => loadPreviousAnalysis(item)}
                    className="text-left p-3 border border-slate-100 rounded-xl hover:shadow-md hover:border-indigo-200 transition-all group"
                  >
                    <p className="font-medium text-slate-800 text-sm">{item.jobTitle}</p>
                    <p className="text-xs text-slate-400 mt-1">{new Date(item.createdAt).toLocaleDateString()}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full bg-${getMatchColor(item.analysisResult?.matchPercentage || 0)}-100 text-${getMatchColor(item.analysisResult?.matchPercentage || 0)}-700`}>
                        {item.analysisResult?.matchPercentage || 0}% Match
                      </span>
                      <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .reveal-on-scroll {
          opacity: 0;
          transform: translateY(20px);
          animation: reveal 0.6s ease-out forwards;
        }
        @keyframes reveal {
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default SmartCVAnalyzer;