// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';
import { authAPI } from '../services/authApi';
import { careerAPI } from '../services/careerApi';
import { resumeAPI } from '../services/resumeApi';
import {
  User,
  Mail,
  FileText,
  CheckCircle,
  Clock,
  TrendingUp,
  Briefcase,
  GraduationCap,
  Sparkles,
  ChevronRight,
  Edit3,
  Upload,
  Download,
  Trash2,
  Eye,
  X,
  Loader2,
  Award,
  Target,
  Zap,
  Shield,
  Plus,
  FileCheck,
  BarChart3,
  Star
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [userData, setUserData] = useState(null);
  const [savedCVs, setSavedCVs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCVModal, setShowCVModal] = useState(false);
  const [showAllCVsModal, setShowAllCVsModal] = useState(false);
  const [cvAnalysis, setCvAnalysis] = useState(null);
  const [selectedCV, setSelectedCV] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
  });

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
      navigate('/login', { replace: true });
      return;
    }
    
    fetchUserData();
    fetchUserProfile();
    fetchSavedCVs();
  }, [navigate]);

  const fetchUserData = async () => {
    try {
      const response = await profileAPI.getUserProfile();
      if (response.data.success) {
        setUserData(response.data.user);
        setEditFormData({
          name: response.data.user.name || '',
          email: response.data.user.email || '',
        });
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchSavedCVs = async () => {
    try {
      const response = await resumeAPI.getUserCVs();
      if (response.data.success) {
        setSavedCVs(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching saved CVs:', error);
      if (userData?.savedCVs) {
        setSavedCVs(userData.savedCVs);
      }
    }
  };

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const savedProfile = localStorage.getItem('careerCopilotProfile');
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Photo must be less than 5MB');
      return;
    }
    
    const formData = new FormData();
    formData.append('photo', file);
    
    setUploading(true);
    try {
      const response = await profileAPI.uploadPhoto(formData);
      if (response.data.success) {
        await fetchUserData();
        alert('Photo uploaded successfully!');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      alert('CV must be less than 10MB');
      return;
    }
    
    const formData = new FormData();
    formData.append('cv', file);
    
    setUploading(true);
    try {
      const response = await profileAPI.uploadCV(formData);
      if (response.data.success) {
        await fetchUserData();
        await fetchSavedCVs();
        alert('CV uploaded successfully! AI analysis will begin shortly.');
        await analyzeCV();
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload CV');
    } finally {
      setUploading(false);
    }
  };

  const analyzeCV = async () => {
    setAnalyzing(true);
    try {
      const response = await profileAPI.analyzeCV();
      if (response.data.success) {
        setCvAnalysis(response.data.data);
        alert('CV analysis complete! Check your skill insights.');
        await fetchUserData();
      }
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleViewCV = (cvPath) => {
    if (cvPath) {
      window.open(`${API_BASE_URL}${cvPath}`, '_blank');
    } else if (userData?.cvUrl) {
      window.open(`${API_BASE_URL}${userData.cvUrl}`, '_blank');
    }
  };

  const handleViewSavedCV = (cv) => {
    setSelectedCV(cv);
    setShowCVModal(true);
  };

  const handleStartAssessment = () => {
    navigate('/questions');
  };

  const handleViewResults = () => {
    if (profile) {
      navigate('/results');
    } else {
      navigate('/questions');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const response = await profileAPI.updateUserProfile(editFormData);
      if (response.data.success) {
        const user = JSON.parse(localStorage.getItem('user'));
        user.name = editFormData.name;
        localStorage.setItem('user', JSON.stringify(user));
        
        alert('Profile updated successfully!');
        setShowEditModal(false);
        await fetchUserData();
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update profile');
    }
  };

  const handleDeleteCV = async (cvId) => {
    if (!window.confirm('Are you sure you want to delete this CV?')) return;
    
    try {
      const response = await resumeAPI.deleteCV(cvId);
      if (response.data.success) {
        await fetchSavedCVs();
        await fetchUserData();
        alert('CV deleted successfully');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete CV');
    }
  };

  // Stats cards data
  const statsCards = [
    {
      title: 'Profile Status',
      value: profile ? 'Completed' : 'Pending',
      icon: profile ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />,
      color: profile ? 'emerald' : 'amber',
      description: profile ? 'Assessment done' : 'Complete assessment',
      action: !profile && 'Take Assessment'
    },
    {
      title: 'CV Status',
      value: userData?.cvUrl ? (userData?.cvAnalyzed ? 'Analyzed' : 'Uploaded') : 'Not uploaded',
      icon: <FileText className="w-5 h-5" />,
      color: userData?.cvUrl ? (userData?.cvAnalyzed ? 'emerald' : 'blue') : 'slate',
      description: userData?.cvUrl ? (userData?.cvAnalyzed ? 'AI analysis complete' : 'Ready for analysis') : 'Upload your CV'
    },
    {
      title: 'Resumes',
      value: savedCVs.length,
      icon: <FileCheck className="w-5 h-5" />,
      color: savedCVs.length > 0 ? 'indigo' : 'slate',
      description: `${savedCVs.length} saved resume${savedCVs.length !== 1 ? 's' : ''}`,
      action: savedCVs.length > 0 && 'View All'
    },
    {
      title: 'Experience',
      value: profile?.experienceLevel || 'Not set',
      icon: <Briefcase className="w-5 h-5" />,
      color: profile?.experienceLevel ? 'purple' : 'slate',
      description: profile?.experienceLevel === 'beginner' ? '0-1 years' : 
                   profile?.experienceLevel === 'intermediate' ? '2-4 years' : 
                   profile?.experienceLevel === 'advanced' ? '5+ years' : 'Select level'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 py-8 lg:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Banner */}
        <div className="mb-8 reveal-on-scroll">
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                Welcome back, {userData?.name?.split(' ')[0] || 'User'}!
              </h1>
              <p className="text-indigo-100">Ready to advance your career today?</p>
            </div>
          </div>
        </div>

        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 reveal-on-scroll">
          <div className="flex flex-col lg:flex-row items-center gap-6">
            {/* Profile Photo */}
            <div className="relative group">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-50 overflow-hidden flex items-center justify-center ring-4 ring-white shadow-lg">
                {userData?.photoUrl ? (
                  <img 
                    src={`${API_BASE_URL}${userData.photoUrl}`}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-indigo-400" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-indigo-600 rounded-full p-1.5 cursor-pointer hover:bg-indigo-700 transition-all duration-300 shadow-md">
                <Upload className="w-3.5 h-3.5 text-white" />
                <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={uploading} />
              </label>
            </div>
            
            {/* User Info */}
            <div className="flex-1 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-2 mb-1">
                <h2 className="text-2xl font-bold text-slate-900">{userData?.name || 'User'}</h2>
                <button 
                  onClick={() => setShowEditModal(true)}
                  className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-slate-500 flex items-center justify-center lg:justify-start gap-1">
                <Mail className="w-4 h-4" /> {userData?.email}
              </p>
              <div className="flex flex-wrap gap-2 mt-3 justify-center lg:justify-start">
                <button 
                  onClick={handleStartAssessment}
                  className="px-3 py-1.5 text-sm bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  {profile ? 'Update Assessment' : 'Take Assessment'}
                </button>
                <button 
                  onClick={() => navigate('/resume-builder')}
                  className="px-3 py-1.5 text-sm bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                >
                  Create Resume
                </button>
              </div>
            </div>
            
            {/* CV Upload Section */}
            <div className="text-center lg:text-right">
              <label className={`inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl text-sm font-medium cursor-pointer hover:from-indigo-700 hover:to-indigo-600 transition-all duration-300 shadow-sm ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : (userData?.cvUrl ? 'Update CV' : 'Upload CV')}
                <input type="file" className="hidden" accept=".pdf" onChange={handleCVUpload} disabled={uploading} />
              </label>
              
              {userData?.cvUrl && (
                <div className="mt-3 space-y-1">
                  <button 
                    onClick={() => handleViewCV(userData.cvUrl)}
                    className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center justify-center lg:justify-end gap-1"
                  >
                    <Eye className="w-3 h-3" /> View Current CV
                  </button>
                  {!userData?.cvAnalyzed && (
                    <button 
                      onClick={analyzeCV}
                      disabled={analyzing}
                      className="text-xs text-amber-600 hover:text-amber-700 flex items-center justify-center lg:justify-end gap-1"
                    >
                      {analyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      {analyzing ? 'Analyzing...' : 'Analyze with AI'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsCards.map((stat, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 hover:shadow-md transition-all duration-300 reveal-on-scroll"
              style={{ transitionDelay: `${idx * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className={`p-2 rounded-xl bg-${stat.color}-50`}>
                  <div className={`text-${stat.color}-600`}>{stat.icon}</div>
                </div>
                <span className={`text-2xl font-bold text-slate-900`}>
                  {typeof stat.value === 'number' ? stat.value : ''}
                </span>
              </div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">{stat.title}</p>
              <p className={`text-lg font-semibold ${stat.value === 'Pending' || stat.value === 'Not uploaded' || stat.value === 'Not set' ? 'text-amber-600' : 'text-slate-900'} truncate`}>
                {typeof stat.value === 'number' ? stat.value : stat.value}
              </p>
              <p className="text-xs text-slate-400 mt-1">{stat.description}</p>
              {stat.action && (
                <button 
                  onClick={stat.title === 'Profile Status' ? handleStartAssessment : () => setShowAllCVsModal(true)}
                  className="text-xs text-indigo-600 hover:text-indigo-700 mt-2 flex items-center gap-1"
                >
                  {stat.action} <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Skills from CV Analysis */}
        {userData?.cvAnalyzed && userData?.cvSkills?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 reveal-on-scroll">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">AI-Extracted Skills</h3>
              </div>
              <button 
                onClick={() => setShowCVModal(true)}
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View Full Analysis <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {userData.cvSkills.slice(0, 12).map((skill, index) => (
                <span 
                  key={index} 
                  className="bg-gradient-to-r from-indigo-50 to-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-medium hover:shadow-sm transition-all"
                >
                  {skill}
                </span>
              ))}
              {userData.cvSkills.length > 12 && (
                <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full text-sm">
                  +{userData.cvSkills.length - 12} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Saved CVs Section */}
        {savedCVs.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 reveal-on-scroll">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <FileCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Your Resumes</h3>
              </div>
              <button 
                onClick={() => setShowAllCVsModal(true)}
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View All ({savedCVs.length}) <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {savedCVs.slice(0, 4).map((cv, idx) => (
                <div 
                  key={cv._id} 
                  className="border border-slate-100 rounded-xl p-3 hover:shadow-md transition-all duration-300 hover:border-indigo-200 group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-slate-900 text-sm">
                        {cv.originalName || 'My Resume'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(cv.uploadedAt).toLocaleDateString()}
                      </p>
                      {cv.formData?.fullName && (
                        <p className="text-xs text-slate-500 mt-1">
                          {cv.formData.fullName}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleViewSavedCV(cv)}
                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCV(cv._id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Content - Career Profile or CTA */}
        {!profile ? (
          <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-100 p-8 lg:p-12 text-center reveal-on-scroll">
            <div className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Target className="w-10 h-10 text-indigo-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Start Your Career Journey</h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              Complete your career assessment to get personalized recommendations and discover your ideal career path.
            </p>
            <button 
              onClick={handleStartAssessment}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-indigo-600 transition-all duration-300 shadow-sm"
            >
              Begin Assessment <Sparkles className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden reveal-on-scroll">
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100/30 px-6 py-4 border-b border-indigo-100">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600" />
                <h3 className="font-semibold text-slate-900">Your Career Profile</h3>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                    Skills
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills?.split(',').slice(0, 8).map((skill, i) => (
                      <span key={i} className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-sm">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                    Interests
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests?.split(',').slice(0, 8).map((interest, i) => (
                      <span key={i} className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-sm">
                        {interest.trim()}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                    Target Position
                  </label>
                  <p className="text-slate-900 font-medium">{profile.goalJob}</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                    Experience Level
                  </label>
                  <p className="text-slate-900 font-medium capitalize">{profile.experienceLevel}</p>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 px-6 py-4 flex flex-wrap gap-3 justify-center">
              <button 
                onClick={handleViewResults}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4" /> View Insights
              </button>
              <button 
                onClick={handleStartAssessment}
                className="px-5 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Update Assessment
              </button>
              <button 
                onClick={() => navigate('/resume-builder')}
                className="px-5 py-2 border border-emerald-200 text-emerald-700 rounded-lg hover:bg-emerald-50 transition-colors"
              >
                <Plus className="w-4 h-4 inline mr-1" /> New Resume
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full animate-scaleIn">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Edit Profile</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-slate-100">
              <button onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">Cancel</button>
              <button onClick={handleUpdateProfile} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* CV Analysis Modal */}
      {showCVModal && selectedCV && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto animate-scaleIn">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-slate-900">Resume Details</h3>
              <button onClick={() => { setShowCVModal(false); setSelectedCV(null); }} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-indigo-50 rounded-xl p-4">
                <p className="text-sm text-slate-700"><span className="font-medium">File:</span> {selectedCV.originalName}</p>
                <p className="text-sm text-slate-700 mt-1"><span className="font-medium">Created:</span> {new Date(selectedCV.uploadedAt).toLocaleString()}</p>
                {selectedCV.formData?.fullName && (
                  <p className="text-sm text-slate-700 mt-1"><span className="font-medium">Name:</span> {selectedCV.formData.fullName}</p>
                )}
              </div>
              
              {selectedCV.formData && (
                <>
                  {selectedCV.formData.email && (
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><Mail className="w-4 h-4" /> Contact</h4>
                      <p className="text-sm text-slate-600">{selectedCV.formData.email} {selectedCV.formData.phone && `• ${selectedCV.formData.phone}`}</p>
                    </div>
                  )}
                  
                  {selectedCV.formData.summary && (
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Professional Summary</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">{selectedCV.formData.summary}</p>
                    </div>
                  )}
                  
                  {selectedCV.formData.skills && selectedCV.formData.skills.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedCV.formData.skills.map((skill, idx) => (
                          <span key={idx} className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-sm">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
              
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => handleViewCV(selectedCV.path)} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"><Eye className="w-4 h-4" /> View PDF</button>
                <button onClick={() => handleDeleteCV(selectedCV._id)} className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors flex items-center justify-center gap-2"><Trash2 className="w-4 h-4" /> Delete</button>
                <button onClick={() => { setShowCVModal(false); setSelectedCV(null); }} className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Saved CVs Modal */}
      {showAllCVsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto animate-scaleIn">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-slate-900">All Resumes ({savedCVs.length})</h3>
              <button onClick={() => setShowAllCVsModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              {savedCVs.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No saved resumes yet. Create one in Resume Builder!</p>
                  <button onClick={() => navigate('/resume-builder')} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">Create Resume</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedCVs.map((cv) => (
                    <div key={cv._id} className="border border-slate-100 rounded-xl p-4 hover:shadow-md transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{cv.originalName || 'My Resume'}</p>
                          <p className="text-xs text-slate-400 mt-1">Created: {new Date(cv.uploadedAt).toLocaleString()}</p>
                          {cv.formData?.fullName && <p className="text-xs text-slate-500 mt-1">{cv.formData.fullName}</p>}
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleViewSavedCV(cv)} className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">View</button>
                          <button onClick={() => handleDeleteCV(cv._id)} className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }
        .reveal-on-scroll {
          opacity: 0;
          transform: translateY(20px);
          animation: reveal 0.6s ease-out forwards;
        }
        @keyframes reveal {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;