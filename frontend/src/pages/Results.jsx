// frontend/src/pages/Results.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/authApi';
import { profileAPI } from '../services/api';
import { careerAPI } from '../services/careerApi';

const Results = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [cvAnalysis, setCvAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('careers');

  useEffect(() => {
    if (!authAPI.isAuthenticated()) {
      navigate('/login');
      return;
    }
    
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get saved profile
      const savedProfile = JSON.parse(localStorage.getItem('careerCopilotProfile'));
      setProfile(savedProfile);
      
      // Get user data with CV analysis
      const userResponse = await profileAPI.getUserProfile();
      if (userResponse.data.success && userResponse.data.user.cvAnalyzed) {
        setCvAnalysis({
          skills: userResponse.data.user.cvSkills,
        });
      }
      
      // Get career recommendations based on CV skills
      if (savedProfile?.skills) {
        const recResponse = await careerAPI.getRecommendations({
          skills: savedProfile.skills,
          experienceLevel: savedProfile.experienceLevel || 'mid',
          goalJob: savedProfile.goalJob,
        });
        if (recResponse.data.success) {
          setRecommendations(recResponse.data.recommendations);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartChat = () => {
    navigate('/chat');
  };

  const handleRetakeAssessment = () => {
    navigate('/questions');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Analyzing your career profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Career Insights</h1>
          <p className="text-gray-600">AI-powered recommendations based on your CV and profile</p>
        </div>

        {/* Skills from CV */}
        {cvAnalysis?.skills && cvAnalysis.skills.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Skills Extracted from Your CV</h2>
            <div className="flex flex-wrap gap-2">
              {cvAnalysis.skills.map((skill, index) => (
                <span key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Career Recommendations */}
        {recommendations.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
            <div className="border-b border-gray-200 bg-gray-50 px-6 py-3">
              <h2 className="text-base font-semibold text-gray-900">Recommended Careers for You</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {recommendations.map((career, index) => (
                <div key={index} className="p-5 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{career.title}</h3>
                      <p className="text-gray-600 text-sm mt-1">{career.description}</p>
                      <div className="flex flex-wrap gap-4 mt-3 text-sm">
                        <span className="text-gray-500">💰 {career.averageSalary}</span>
                        <span className="text-gray-500">📈 Growth: {career.growthRate}</span>
                        <span className="text-gray-500">🎯 Match: {career.matchPercentage}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${career.matchPercentage}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skill Gap Analysis */}
        {recommendations.length > 0 && recommendations[0].missingSkills?.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Skills to Develop</h2>
            <div className="flex flex-wrap gap-2">
              {recommendations[0].missingSkills.slice(0, 8).map((skill, index) => (
                <span key={index} className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-3">Focus on developing these skills to increase your career match percentage.</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
          <button
            onClick={handleStartChat}
            className="px-6 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Chat with AI Career Advisor
          </button>
          <button
            onClick={handleRetakeAssessment}
            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            Upload New CV
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;