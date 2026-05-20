// frontend/src/pages/EditForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { profileAPI } from '../services/profileApi';
import { careerAPI } from '../services/careerApi';
import SkillsDropdown from '../components/SkillsDropdown';

const EditForm = ({ profile: propProfile, onUpdate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [skillsList, setSkillsList] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState('mid');
  
  const [formData, setFormData] = useState({
    skills: '',
    interests: '',
    goalJob: '',
    experienceLevel: 'mid',
    averageSalary: '',
    growthRate: '',
    commonRoles: ''
  });

  // Experience level options
  const experienceOptions = [
    { value: 'junior', label: 'Junior / Entry Level', years: '0-2 years' },
    { value: 'mid', label: 'Mid-Level', years: '3-5 years' },
    { value: 'senior', label: 'Senior Level', years: '6-9 years' },
    { value: 'lead', label: 'Lead / Principal', years: '10+ years' }
  ];

  const profile = propProfile || location.state?.profile;

  useEffect(() => {
    fetchSkills();
    if (profile) {
      setFormData(prev => ({
        ...prev,
        skills: profile.skills || '',
        interests: profile.interests || '',
        goalJob: profile.goalJob || '',
        experienceLevel: profile.experienceLevel || 'mid'
      }));
      setSelectedExperience(profile.experienceLevel || 'mid');
      // Fetch fresh data for this career with the experience level
      if (profile.goalJob) {
        fetchCareerData(profile.goalJob, profile.experienceLevel || 'mid');
      }
    } else {
      navigate('/questions');
    }
  }, [profile, navigate]);

  const fetchSkills = async () => {
    setLoadingSkills(true);
    try {
      const response = await careerAPI.getAllSkills();
      if (response.data.success) {
        setSkillsList(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching skills:', error);
    } finally {
      setLoadingSkills(false);
    }
  };

  const fetchCareerData = async (title, experienceLevel) => {
    setIsFetching(true);
    setError('');
    
    try {
      const response = await careerAPI.getCareerData({
        title: title,
        experienceLevel: experienceLevel
      });
      
      if (response.data.success) {
        const data = response.data.data;
        setFormData(prev => ({
          ...prev,
          skills: data.requiredSkills?.join(', ') || prev.skills,
          interests: data.interests?.join(', ') || prev.interests,
          averageSalary: data.salaryRange || '',
          growthRate: data.growthRate || '',
          commonRoles: data.commonRoles?.join(', ') || ''
        }));
        setSuccess('Career data refreshed from live sources!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      console.error('Error fetching career data:', error);
      setError('Failed to refresh career data. Using existing data.');
    } finally {
      setIsFetching(false);
    }
  };

  const handleExperienceChange = async (e) => {
    const experience = e.target.value;
    setSelectedExperience(experience);
    setFormData(prev => ({ ...prev, experienceLevel: experience }));
    
    if (formData.goalJob && experience) {
      await fetchCareerData(formData.goalJob, experience);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

 // frontend/src/pages/EditForm.jsx - Update handleSubmit function

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!formData.skills.trim()) {
    setError('Please select your skills');
    return;
  }
  if (!formData.interests.trim()) {
    setError('Please enter your interests');
    return;
  }
  if (!formData.goalJob.trim()) {
    setError('Please enter your target position');
    return;
  }

  setLoading(true);
  setError('');
  setSuccess('');
  
  // Map experience level to match backend enum
  const experienceLevelMap = {
    junior: 'junior',
    mid: 'intermediate',
    senior: 'advanced',
    lead: 'advanced'
  };
  
  try {
    const response = await profileAPI.updateProfile(profile.profileId, {
      skills: formData.skills,
      interests: formData.interests,
      goalJob: formData.goalJob,
      experienceLevel: experienceLevelMap[formData.experienceLevel] || 'intermediate'
    });
    
    if (response.data.success) {
      setSuccess('Profile updated successfully');
      
      const updatedProfile = {
        ...formData,
        profileId: profile.profileId,
        createdAt: profile.createdAt,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem('careerCopilotProfile', JSON.stringify(updatedProfile));
      
      if (onUpdate) {
        onUpdate(updatedProfile);
      }
      
      setTimeout(() => {
        navigate('/results');
      }, 1500);
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    setError(error.response?.data?.message || 'Failed to update profile. Please try again.');
  } finally {
    setLoading(false);
  }
};

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Profile</h1>
            <p className="text-gray-600">Update your career assessment information</p>
          </div>

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
              <p className="text-green-600 text-sm">{success}</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {isFetching && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <p className="text-blue-600 text-sm">Refreshing live career data...</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Target Position (read-only, from career selection) */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Career
              </label>
              <input
                type="text"
                name="goalJob"
                value={formData.goalJob}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>

            {/* Experience Level Dropdown */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience Level
              </label>
              <select
                value={selectedExperience}
                onChange={handleExperienceChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 bg-white"
                disabled={loading || isFetching}
              >
                {experienceOptions.map((exp) => (
                  <option key={exp.value} value={exp.value}>
                    {exp.label} ({exp.years})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Changing experience level will refresh salary and skill data</p>
            </div>

            {/* Skills Dropdown */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technical Skills
              </label>
              {loadingSkills ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                  <span className="text-sm text-gray-500">Loading skills...</span>
                </div>
              ) : (
                <SkillsDropdown
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="Select your skills..."
                  disabled={loading}
                  skillsList={skillsList}
                />
              )}
            </div>

            {/* Professional Interests */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Professional Interests
              </label>
              <input
                type="text"
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                placeholder="Web development, Data science, Product management"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900"
                disabled={loading}
              />
            </div>

            {/* Salary & Growth (Read-only, from API) */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Average Salary ({experienceOptions.find(e => e.value === selectedExperience)?.label})
                </label>
                <input
                  type="text"
                  name="averageSalary"
                  value={formData.averageSalary}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Growth Rate
                </label>
                <input
                  type="text"
                  name="growthRate"
                  value={formData.growthRate}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
            </div>

            {/* Common Roles (Read-only, from API) */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Common Job Titles
              </label>
              <input
                type="text"
                name="commonRoles"
                value={formData.commonRoles}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>

            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => navigate('/results')}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
                disabled={loading}
              >
                Cancel
              </button>
              
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditForm;