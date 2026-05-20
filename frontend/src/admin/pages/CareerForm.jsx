// frontend/src/admin/pages/CareerForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminAPI } from '../api/adminApi';

const CareerForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [autoFetching, setAutoFetching] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState('mid');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requiredSkills: [],
    interests: [],
    experienceLevels: ['beginner', 'intermediate', 'advanced'],
    averageSalary: '',
    growthRate: '',
    commonRoles: [],
  });

  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [roleInput, setRoleInput] = useState('');

  // Experience level options
  const experienceOptions = [
    { value: 'junior', label: 'Junior / Entry Level', years: '0-2 years', salaryMultiplier: 0.7 },
    { value: 'mid', label: 'Mid-Level', years: '3-5 years', salaryMultiplier: 1.0 },
    { value: 'senior', label: 'Senior Level', years: '6-9 years', salaryMultiplier: 1.3 },
    { value: 'lead', label: 'Lead / Principal', years: '10+ years', salaryMultiplier: 1.6 }
  ];

  useEffect(() => {
    if (isEdit) {
      fetchCareerData();
    }
  }, [isEdit]);

  const fetchCareerData = async () => {
    setFetching(true);
    try {
      const response = await adminAPI.getCareer(id);
      if (response.data.success) {
        const career = response.data.data;
        setFormData({
          title: career.title || '',
          description: career.description || '',
          requiredSkills: career.requiredSkills || [],
          interests: career.interests || [],
          experienceLevels: career.experienceLevels || ['beginner', 'intermediate', 'advanced'],
          averageSalary: career.averageSalary || '',
          growthRate: career.growthRate || '',
          commonRoles: career.commonRoles || [],
        });
      }
    } catch (error) {
      console.error('Error fetching career:', error);
      setError('Failed to fetch career data');
    } finally {
      setFetching(false);
    }
  };

  // frontend/src/admin/pages/CareerForm.jsx - Fix handleAutoFetch function

const handleAutoFetch = async () => {
  if (!formData.title.trim()) {
    setError('Please enter a career title first');
    return;
  }

  setAutoFetching(true);
  setError('');
  setSuccess('');
  
  try {
    // Send as simple object, not nested
    const response = await adminAPI.autoFetchCareerData(
      formData.title.trim(),  // Send title as first param
      selectedExperience       // Send experience as second param
    );
    
    if (response.data.success) {
      const fetchedData = response.data.data;
      
      setFormData(prev => ({
        ...prev,
        description: fetchedData.description || prev.description,
        requiredSkills: fetchedData.requiredSkills || prev.requiredSkills,
        interests: fetchedData.interests || prev.interests,
        averageSalary: fetchedData.salaryRange || prev.averageSalary,
        growthRate: fetchedData.growthRate || prev.growthRate,
        commonRoles: fetchedData.commonRoles || prev.commonRoles,
      }));
      
      const expLabel = experienceOptions.find(e => e.value === selectedExperience)?.label;
      setSuccess(`✅ Data successfully fetched from Gemini AI for ${expLabel} (${experienceOptions.find(e => e.value === selectedExperience)?.years})!`);
    } else {
      setError(response.data.message || 'Failed to fetch data');
    }
  } catch (error) {
    console.error('Auto-fetch error:', error);
    setError(error.response?.data?.message || 'Failed to auto-fetch data. Please try again.');
  } finally {
    setAutoFetching(false);
  }
};

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  const handleExperienceChange = (e) => {
    const options = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({ ...prev, experienceLevels: options }));
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(s => s !== skill)
    }));
  };

  const addInterest = () => {
    if (interestInput.trim() && !formData.interests.includes(interestInput.trim())) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, interestInput.trim()]
      }));
      setInterestInput('');
    }
  };

  const removeInterest = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const addRole = () => {
    if (roleInput.trim() && !formData.commonRoles.includes(roleInput.trim())) {
      setFormData(prev => ({
        ...prev,
        commonRoles: [...prev.commonRoles, roleInput.trim()]
      }));
      setRoleInput('');
    }
  };

  const removeRole = (role) => {
    setFormData(prev => ({
      ...prev,
      commonRoles: prev.commonRoles.filter(r => r !== role)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.title.trim()) {
      setError('Career title is required');
      setLoading(false);
      return;
    }

    try {
      if (isEdit) {
        await adminAPI.updateCareer(id, formData);
        setSuccess('Career updated successfully!');
        setTimeout(() => navigate('/admin/careers'), 1500);
      } else {
        await adminAPI.createCareer(formData);
        setSuccess('Career created successfully with AI-powered data!');
        setTimeout(() => navigate('/admin/careers'), 1500);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save career');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading career data...</p>
        </div>
      </div>
    );
  }

  const selectedExpInfo = experienceOptions.find(e => e.value === selectedExperience);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-0">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
        {isEdit ? 'Edit Career' : 'Add New Career'}
      </h1>
      
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-green-600 text-sm">{success}</p>
        </div>
      )}
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}
      
      {/* AI Auto-Fetch Section */}
      {!isEdit && (
        <div className="mb-6 p-5 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">🤖</span>
            <h3 className="text-base font-semibold text-gray-800">AI Auto-Fetch from Gemini</h3>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Live Data</span>
          </div>
          <p className="text-xs text-gray-600 mb-4">
            Enter a career title and select experience level. Gemini AI will fetch real-time market data including salary, skills, and growth rate.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Career Title Input */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Career Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Frontend Developer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              />
            </div>
            
            {/* Experience Level Selector */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Experience Level *</label>
              <div className="grid grid-cols-2 gap-2">
                {experienceOptions.map((exp) => (
                  <button
                    key={exp.value}
                    type="button"
                    onClick={() => setSelectedExperience(exp.value)}
                    className={`px-3 py-2 text-sm rounded-lg transition-all ${
                      selectedExperience === exp.value
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium">{exp.label}</div>
                    <div className="text-xs opacity-75">{exp.years}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleAutoFetch}
            disabled={autoFetching || !formData.title.trim()}
            className="w-full mt-4 px-4 py-2.5 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {autoFetching ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Fetching Live Data from Gemini...
              </>
            ) : (
              `✨ Auto-Fetch Data for ${selectedExpInfo?.label} (${selectedExpInfo?.years})`
            )}
          </button>
          
          <p className="text-xs text-gray-500 mt-3 text-center">
            💡 Fetches real-time salary, skills, and market data from Google Gemini AI
          </p>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Career Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="e.g., Digital Marketing Specialist"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 text-sm"
          />
        </div>
        
        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            placeholder="Describe the career role, responsibilities, and requirements..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
          />
        </div>
        
        {/* Required Skills */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Required Skills</label>
          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="e.g., JavaScript"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            />
            <button
              type="button"
              onClick={addSkill}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Add Skill
            </button>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[40px]">
            {formData.requiredSkills.map((skill, index) => (
              <span key={index} className="bg-gray-100 px-2 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1 sm:gap-2">
                {skill}
                <button type="button" onClick={() => removeSkill(skill)} className="text-red-500 hover:text-red-700">×</button>
              </span>
            ))}
          </div>
        </div>
        
        {/* Interests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Interests / Categories</label>
          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            <input
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              placeholder="e.g., Web Development"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
            />
            <button
              type="button"
              onClick={addInterest}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Add Interest
            </button>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[40px]">
            {formData.interests.map((interest, index) => (
              <span key={index} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1 sm:gap-2">
                {interest}
                <button type="button" onClick={() => removeInterest(interest)} className="text-red-500 hover:text-red-700">×</button>
              </span>
            ))}
          </div>
        </div>
        
        {/* Experience Levels */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Supported Experience Levels</label>
          <select
            multiple
            value={formData.experienceLevels}
            onChange={handleExperienceChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
            size="3"
          >
            <option value="beginner">Beginner (0-1 years)</option>
            <option value="intermediate">Intermediate (2-4 years)</option>
            <option value="advanced">Advanced (5+ years)</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple levels</p>
        </div>
        
        {/* Salary & Growth */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Average Salary</label>
            <input
              type="text"
              name="averageSalary"
              value={formData.averageSalary}
              onChange={handleChange}
              placeholder="$50,000 - $80,000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Growth Rate</label>
            <input
              type="text"
              name="growthRate"
              value={formData.growthRate}
              onChange={handleChange}
              placeholder="15%"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
            />
          </div>
        </div>
        
        {/* Common Roles */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Common Job Titles</label>
          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            <input
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="e.g., SEO Specialist"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRole())}
            />
            <button
              type="button"
              onClick={addRole}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Add Role
            </button>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[40px]">
            {formData.commonRoles.map((role, index) => (
              <span key={index} className="bg-gray-100 px-2 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1 sm:gap-2">
                {role}
                <button type="button" onClick={() => removeRole(role)} className="text-red-500 hover:text-red-700">×</button>
              </span>
            ))}
          </div>
        </div>
        
        {/* Info Box */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-gray-800 mb-1">Experience-Based Market Data</h4>
              <p className="text-xs text-gray-600">
                When you use Auto-Fetch, Gemini AI fetches real-time salary and requirements based on the selected experience level:
              </p>
              <ul className="text-xs text-gray-600 mt-2 space-y-1">
                <li>• <strong>Junior/Entry Level:</strong> Salaries for 0-2 years experience</li>
                <li>• <strong>Mid-Level:</strong> Salaries for 3-5 years experience</li>
                <li>• <strong>Senior Level:</strong> Salaries for 6-9 years experience</li>
                <li>• <strong>Lead/Principal:</strong> Salaries for 10+ years experience</li>
              </ul>
              <p className="text-xs text-green-600 mt-2">
                ✅ Data is fetched live from Google Gemini AI and is always up-to-date!
              </p>
            </div>
          </div>
        </div>
        
        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/admin/careers')}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm order-2 sm:order-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition text-sm order-1 sm:order-2 disabled:opacity-50"
          >
            {loading ? 'Saving...' : (isEdit ? 'Update Career' : 'Create Career')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CareerForm;