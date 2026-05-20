// frontend/src/pages/QuestionForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';
import { authAPI } from '../services/authApi';

const QuestionForm = ({ setUserProfile }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [cvAnalysis, setCvAnalysis] = useState(null);
  const [userData, setUserData] = useState(null);
  const [existingCV, setExistingCV] = useState(null);
  const [showCVPreview, setShowCVPreview] = useState(false);
  const [cvText, setCvText] = useState('');
  const [loadingCvText, setLoadingCvText] = useState(false);
  const [analysisInProgress, setAnalysisInProgress] = useState(false);

  useEffect(() => {
    if (!authAPI.isAuthenticated()) {
      navigate('/login');
      return;
    }
    fetchUserData();
  }, [navigate]);

  const fetchUserData = async () => {
    try {
      const response = await profileAPI.getUserProfile();
      if (response.data.success) {
        setUserData(response.data.user);
        
        // Check if user has existing CV
        if (response.data.user.cvUrl) {
          setExistingCV({
            url: response.data.user.cvUrl,
            fileName: response.data.user.cvFileName || 'Your CV',
            uploadedAt: response.data.user.cvUploadedAt,
            analyzed: response.data.user.cvAnalyzed || false
          });
          
          // If already analyzed, load the analysis
          if (response.data.user.cvAnalyzed && response.data.user.cvSkills) {
            setCvAnalysis({
              skills: response.data.user.cvSkills,
              interests: response.data.user.cvInterests || [],
              experienceLevel: response.data.user.cvExperienceLevel || 'mid',
              yearsOfExperience: response.data.user.cvYearsOfExperience || 0,
              summary: response.data.user.cvSummary || '',
              strengths: response.data.user.cvStrengths || [],
              recommendedCareers: response.data.user.cvRecommendedCareers || []
            });
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      setError('CV must be less than 10MB');
      return;
    }
    
    setCvFile(file);
    setError('');
    setSuccess('');
    await uploadAndAnalyzeCV(file);
  };

  const uploadAndAnalyzeCV = async (file) => {
    setUploading(true);
    setAnalyzing(true);
    setAnalysisInProgress(true);
    
    const formData = new FormData();
    formData.append('cv', file);
    
    try {
      // Upload CV
      const uploadResponse = await profileAPI.uploadCV(formData);
      if (!uploadResponse.data.success) {
        throw new Error(uploadResponse.data.message || 'Upload failed');
      }
      
      setSuccess('CV uploaded successfully! Analyzing your skills...');
      
      // Analyze CV with AI
      const analysisResponse = await profileAPI.analyzeCV();
      if (analysisResponse.data.success) {
        const analysisData = analysisResponse.data.data;
        setCvAnalysis(analysisData);
        
        // Update existing CV info
        setExistingCV({
          url: uploadResponse.data.cvUrl,
          fileName: file.name,
          uploadedAt: new Date().toISOString(),
          analyzed: true
        });
        
        setSuccess('CV analysis complete! Redirecting to your recommendations...');
        
        // Auto-save profile with extracted skills
        const profileData = {
          skills: analysisData.skills?.join(', ') || '',
          interests: analysisData.interests?.join(', ') || '',
          goalJob: analysisData.recommendedCareers?.[0] || '',
          experienceLevel: analysisData.experienceLevel || 'mid',
        };
        
        const saveResponse = await profileAPI.saveProfile(profileData);
        if (saveResponse.data.success) {
          const finalProfile = {
            ...profileData,
            profileId: saveResponse.data.profileId,
            createdAt: saveResponse.data.createdAt,
            cvAnalysis: analysisData,
          };
          setUserProfile(finalProfile);
          localStorage.setItem('careerCopilotProfile', JSON.stringify(finalProfile));
          
          // Redirect to results after short delay
          setTimeout(() => navigate('/results'), 2000);
        }
      }
    } catch (error) {
      console.error('CV processing error:', error);
      setError(error.response?.data?.message || 'Failed to process CV. Please try again.');
      setAnalysisInProgress(false);
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const reAnalyzeCV = async () => {
    if (!existingCV) {
      setError('No CV found to analyze. Please upload a CV first.');
      return;
    }
    
    setAnalyzing(true);
    setAnalysisInProgress(true);
    setError('');
    
    try {
      const analysisResponse = await profileAPI.analyzeCV();
      if (analysisResponse.data.success) {
        const analysisData = analysisResponse.data.data;
        setCvAnalysis(analysisData);
        setSuccess('CV re-analyzed successfully!');
        
        // Update profile with new analysis
        const profileData = {
          skills: analysisData.skills?.join(', ') || '',
          interests: analysisData.interests?.join(', ') || '',
          goalJob: analysisData.recommendedCareers?.[0] || '',
          experienceLevel: analysisData.experienceLevel || 'mid',
        };
        
        await profileAPI.saveProfile(profileData);
        
        setTimeout(() => navigate('/results'), 1500);
      } else {
        throw new Error('Analysis failed');
      }
    } catch (error) {
      console.error('Re-analysis error:', error);
      setError('Failed to re-analyze CV. Please try again.');
    } finally {
      setAnalyzing(false);
      setAnalysisInProgress(false);
    }
  };

  const viewCVContent = async () => {
    if (!existingCV) return;
    
    setLoadingCvText(true);
    setShowCVPreview(true);
    
    try {
      const response = await profileAPI.getCVText();
      if (response.data.success) {
        setCvText(response.data.text || 'CV content loaded successfully. The AI has analyzed your skills and experience.');
      } else {
        setCvText('Unable to load CV content. The file has been uploaded successfully and AI analysis is available.');
      }
    } catch (error) {
      console.error('Error loading CV text:', error);
      setCvText('CV uploaded successfully! Your skills have been extracted for career recommendations.');
    } finally {
      setLoadingCvText(false);
    }
  };

  const removeCV = async () => {
    if (!window.confirm('Are you sure you want to remove your CV? You can upload a new one later.')) {
      return;
    }
    
    setLoading(true);
    try {
      const response = await profileAPI.deleteCV();
      if (response.data.success) {
        setExistingCV(null);
        setCvAnalysis(null);
        setCvFile(null);
        setCvText('');
        setShowCVPreview(false);
        setSuccess('CV removed successfully. You can upload a new one.');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      console.error('Error removing CV:', error);
      setError('Failed to remove CV. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const continueWithoutCV = () => {
    navigate('/questions/manual');
  };

  const goToResults = () => {
    navigate('/results');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
            Smart Career Assessment
          </h1>
          <p className="text-gray-600 max-w-md mx-auto">
            Upload your CV and let AI analyze your skills, suggest careers, and create a personalized roadmap
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-600 text-sm">{success}</p>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden">
          <div className="p-6 sm:p-8">
            
            {/* CV Status Section */}
            {existingCV ? (
              <div className="space-y-6">
                {/* CV Already Uploaded Banner */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-green-800">CV Already Uploaded</h3>
                      <p className="text-sm text-green-600 mt-1">
                        File: <span className="font-medium">{existingCV.fileName}</span>
                      </p>
                      <p className="text-xs text-green-500 mt-0.5">
                        Uploaded: {existingCV.uploadedAt ? new Date(existingCV.uploadedAt).toLocaleDateString() : 'Recently'}
                      </p>
                      {existingCV.analyzed && cvAnalysis ? (
                        <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                          <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                          ✓ AI analysis completed
                        </p>
                      ) : (
                        <p className="text-xs text-yellow-600 mt-2 flex items-center gap-1">
                          <span className="inline-block w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
                          Ready for AI analysis
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons for Existing CV */}
               
                {/* CV Preview Modal */}
                {showCVPreview && (
                  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowCVPreview(false)}>
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-900">CV Resume Preview</h3>
                        <button onClick={() => setShowCVPreview(false)} className="p-1 text-gray-400 hover:text-gray-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <div className="p-6 overflow-y-auto max-h-[60vh]">
                        {loadingCvText ? (
                          <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                          </div>
                        ) : (
                          <div className="prose prose-sm max-w-none">
                            <p className="text-gray-700 whitespace-pre-wrap">{cvText}</p>
                            {!cvText && (
                              <div className="text-center py-8 text-gray-500">
                                <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p>Your CV has been uploaded and analyzed.</p>
                                <p className="text-sm">The AI has extracted your skills and experience for career recommendations.</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="p-4 border-t border-gray-100">
                        <button onClick={() => setShowCVPreview(false)} className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all">
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Analysis Results Summary */}
                {cvAnalysis && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      AI Analysis Results
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="bg-white rounded-lg p-2 text-center">
                        <p className="text-2xl font-bold text-blue-600">{cvAnalysis.skills?.length || 0}</p>
                        <p className="text-xs text-gray-500">Skills Found</p>
                      </div>
                      <div className="bg-white rounded-lg p-2 text-center">
                        <p className="text-2xl font-bold text-blue-600">{cvAnalysis.recommendedCareers?.length || 0}</p>
                        <p className="text-xs text-gray-500">Career Matches</p>
                      </div>
                      <div className="bg-white rounded-lg p-2 text-center">
                        <p className="text-sm font-semibold text-blue-600 capitalize">{cvAnalysis.experienceLevel || 'Mid'}</p>
                        <p className="text-xs text-gray-500">Experience Level</p>
                      </div>
                      <div className="bg-white rounded-lg p-2 text-center">
                        <p className="text-sm font-semibold text-blue-600">{cvAnalysis.yearsOfExperience || 'N/A'} yrs</p>
                        <p className="text-xs text-gray-500">Experience</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Upload CV Section - No Existing CV */
              <div className="text-center">
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 mb-6 hover:border-indigo-300 transition-colors">
                  <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-gray-600 mb-2">Upload your CV (PDF format)</p>
                  <p className="text-xs text-gray-400 mb-4">AI will extract your skills and suggest career paths</p>
                  <label className={`inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl cursor-pointer hover:bg-gray-800 transition-all ${uploading ? 'opacity-50' : ''}`}>
                    {uploading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    )}
                    {uploading ? 'Uploading...' : '📄 Upload CV'}
                    <input type="file" className="hidden" accept=".pdf" onChange={handleCVUpload} disabled={uploading} />
                  </label>
                </div>
                
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">or</span>
                  </div>
                </div>
                
                <button
                  onClick={continueWithoutCV}
                  className="text-indigo-600 hover:text-indigo-700 text-sm font-medium inline-flex items-center gap-1"
                >
                  Continue without CV
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Analysis Progress Indicator */}
          {analysisInProgress && !cvAnalysis && !existingCV?.analyzed && (
            <div className="border-t border-gray-100 p-6 bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
                <p className="text-indigo-700 text-sm">AI is analyzing your CV and generating career recommendations...</p>
              </div>
              <div className="mt-3 w-full bg-indigo-100 rounded-full h-1.5">
                <div className="bg-indigo-600 h-1.5 rounded-full animate-pulse" style={{ width: '70%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">This may take a few seconds</p>
            </div>
          )}

          {/* Info Footer */}
          <div className="border-t border-gray-100 p-4 bg-gray-50">
            <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure & Private
              </span>
              <span>•</span>
              <span>AI-Powered Analysis</span>
              <span>•</span>
              <span>Free Career Insights</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionForm;