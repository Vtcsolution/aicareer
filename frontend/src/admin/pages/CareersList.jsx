// frontend/src/admin/pages/CareersList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../api/adminApi';

const CareersList = () => {
  const navigate = useNavigate();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    fetchCareers();
  }, []);

  const fetchCareers = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getCareers();
      if (response.data.success) {
        setCareers(response.data.data);
      }
    } catch (error) {
      setError('Failed to fetch careers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminAPI.deleteCareer(id);
      fetchCareers();
      setShowDeleteModal(null);
    } catch (error) {
      alert('Failed to delete career');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await adminAPI.toggleCareerStatus(id);
      fetchCareers();
    } catch (error) {
      alert('Failed to toggle status');
    }
  };

  const filteredCareers = careers.filter(career =>
    career.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    career.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading careers...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Careers</h1>
        <button
          onClick={() => navigate('/admin/careers/new')}
          className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition"
        >
          + Add New Career
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search careers by title or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-96 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900"
        />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Careers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCareers.map((career) => (
          <div key={career._id} className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{career.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{career.averageSalary}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  career.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {career.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{career.description}</p>
              
              {/* Interests */}
              {career.interests && career.interests.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">Interests:</p>
                  <div className="flex flex-wrap gap-1">
                    {career.interests.slice(0, 3).map((interest, i) => (
                      <span key={i} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {interest}
                      </span>
                    ))}
                    {career.interests.length > 3 && (
                      <span className="text-xs text-gray-500">+{career.interests.length - 3}</span>
                    )}
                  </div>
                </div>
              )}
              
              {/* Required Skills */}
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Required Skills:</p>
                <div className="flex flex-wrap gap-1">
                  {career.requiredSkills?.slice(0, 5).map((skill, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {skill}
                    </span>
                  ))}
                  {career.requiredSkills?.length > 5 && (
                    <span className="text-xs text-gray-500">+{career.requiredSkills.length - 5}</span>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setSelectedCareer(career);
                      setShowViewModal(true);
                    }}
                    className="text-gray-600 hover:text-gray-800 text-sm"
                  >
                    View
                  </button>
                  <button
                    onClick={() => navigate(`/admin/careers/edit/${career._id}`)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggleStatus(career._id, career.isActive)}
                    className={`${career.isActive ? 'text-orange-600' : 'text-green-600'} hover:opacity-80 text-sm`}
                  >
                    {career.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => setShowDeleteModal(career)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Growth: {career.growthRate}</p>
                  <p className="text-xs text-gray-500">{career.requiredSkills?.length || 0} skills required</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCareers.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">No careers found. Click "Add New Career" to create one.</p>
        </div>
      )}

      {/* View Career Modal */}
      {showViewModal && selectedCareer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">{selectedCareer.title}</h2>
              <button onClick={() => setShowViewModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-700">Description</h3>
                <p className="text-gray-600 mt-1">{selectedCareer.description}</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-700">Required Skills</h3>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedCareer.requiredSkills?.map((skill, i) => (
                    <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm">{skill}</span>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-700">Interests</h3>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedCareer.interests?.map((interest, i) => (
                    <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">{interest}</span>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-700">Average Salary</h3>
                  <p className="text-gray-600">{selectedCareer.averageSalary}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700">Growth Rate</h3>
                  <p className="text-gray-600">{selectedCareer.growthRate}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700">Experience Levels</h3>
                  <p className="text-gray-600 capitalize">{selectedCareer.experienceLevels?.join(', ')}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700">Status</h3>
                  <p className={`${selectedCareer.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedCareer.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
              
              {selectedCareer.commonRoles?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700">Common Job Titles</h3>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedCareer.commonRoles.map((role, i) => (
                      <span key={i} className="bg-gray-100 px-3 py-1 rounded-full text-sm">{role}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-3 mt-6 pt-4 border-t">
              <button
                onClick={() => {
                  setShowViewModal(false);
                  navigate(`/admin/careers/edit/${selectedCareer._id}`);
                }}
                className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800"
              >
                Edit Career
              </button>
              <button
                onClick={() => setShowViewModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{showDeleteModal.title}"? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteModal._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareersList;