// frontend/src/admin/pages/UsersList.jsx
import React, { useState, useEffect } from 'react';
import { adminAPI } from '../api/adminApi';

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [recommendations, setRecommendations] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getUsers();
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewUser = async (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
    try {
      const response = await adminAPI.getUserCareerRecommendations(user._id);
      if (response.data.success) {
        setRecommendations(response.data.recommendations);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await adminAPI.deleteUser(id);
      fetchUsers();
      setShowDeleteModal(null);
      if (showUserModal) setShowUserModal(false);
    } catch (error) {
      alert('Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user =>
    user.skills?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.goalJob?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.interests?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800"></div>
          <p className="mt-4 text-gray-500">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-0 sm:px-0">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Manage Users</h1>
        <p className="text-sm text-gray-500 mt-1">View and manage all registered users</p>
      </div>
      
      {/* Search Bar */}
      <div className="mb-4 sm:mb-6">
        <div className="relative w-full sm:max-w-md">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800 text-sm"
          />
        </div>
      </div>
      
      {/* Mobile Card View (for small screens) */}
      <div className="block lg:hidden space-y-3">
        {filteredUsers.map((user) => (
          <div key={user._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <div className="mb-2">
                  <span className="text-xs text-gray-500">Skills</span>
                  <p className="text-sm text-gray-800 font-medium break-words">{user.skills || '—'}</p>
                </div>
                <div className="mb-2">
                  <span className="text-xs text-gray-500">Interests</span>
                  <p className="text-sm text-gray-600 break-words">{user.interests || '—'}</p>
                </div>
                <div className="mb-2">
                  <span className="text-xs text-gray-500">Goal Job</span>
                  <p className="text-sm text-gray-800 break-words">{user.goalJob || '—'}</p>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    user.experienceLevel === 'advanced' ? 'bg-purple-100 text-purple-700' :
                    user.experienceLevel === 'intermediate' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {user.experienceLevel}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-3 border-t border-gray-100">
              <button
                onClick={() => handleViewUser(user)}
                className="flex-1 px-3 py-1.5 text-blue-600 border border-blue-200 rounded-lg text-sm font-medium hover:bg-blue-50 transition"
              >
                View Details
              </button>
              <button
                onClick={() => setShowDeleteModal(user)}
                className="flex-1 px-3 py-1.5 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-50 transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-400">No users found</p>
          </div>
        )}
      </div>

      {/* Desktop Table View (for large screens) */}
      <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skills</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interests</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Goal Job</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experience</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-700 max-w-[200px] truncate">{user.skills || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-[150px] truncate">{user.interests || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{user.goalJob || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.experienceLevel === 'advanced' ? 'bg-purple-100 text-purple-700' :
                      user.experienceLevel === 'intermediate' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {user.experienceLevel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewUser(user)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setShowDeleteModal(user)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-gray-400">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal - Responsive */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-4 sm:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800">User Details</h2>
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setSelectedUser(null);
                  setRecommendations(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4 sm:space-y-5">
              {/* User Info */}
              <div className="bg-gray-50 rounded-lg p-4 sm:p-5">
                <h3 className="font-semibold text-gray-800 mb-3 text-xs sm:text-sm uppercase tracking-wide">Profile Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Skills</p>
                    <p className="font-medium text-gray-800 break-words">{selectedUser.skills || '—'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Interests</p>
                    <p className="font-medium text-gray-800 break-words">{selectedUser.interests || '—'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Goal Job</p>
                    <p className="font-medium text-gray-800 break-words">{selectedUser.goalJob || '—'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Experience Level</p>
                    <p className="font-medium text-gray-800 capitalize">{selectedUser.experienceLevel || '—'}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-gray-500 text-xs mb-1">Profile ID</p>
                    <p className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded inline-block break-all">{selectedUser.profileId}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-gray-500 text-xs mb-1">Created</p>
                    <p className="font-medium text-gray-600 text-sm">{new Date(selectedUser.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
              
              {/* Career Recommendations */}
              {recommendations && recommendations.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-4 sm:p-5">
                  <h3 className="font-semibold text-gray-800 mb-3 text-xs sm:text-sm uppercase tracking-wide">Career Recommendations</h3>
                  <div className="space-y-3">
                    {recommendations.slice(0, 3).map((rec, idx) => (
                      <div key={idx} className="border-b border-blue-100 pb-3 last:border-0 last:pb-0">
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-1">
                          <p className="font-medium text-gray-800">{rec.title}</p>
                          <span className="text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full">{rec.matchPercentage}% Match</span>
                        </div>
                        {rec.missingSkills?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            <span className="text-xs text-gray-500 mr-1">Missing:</span>
                            {rec.missingSkills.slice(0, 3).map((skill, i) => (
                              <span key={i} className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Update Form */}
              <div className="border-t border-gray-100 pt-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-xs sm:text-sm uppercase tracking-wide">Update User Profile</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Skills</label>
                    <input
                      type="text"
                      value={selectedUser.skills || ''}
                      onChange={(e) => setSelectedUser({...selectedUser, skills: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Interests</label>
                    <input
                      type="text"
                      value={selectedUser.interests || ''}
                      onChange={(e) => setSelectedUser({...selectedUser, interests: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Goal Job</label>
                    <input
                      type="text"
                      value={selectedUser.goalJob || ''}
                      onChange={(e) => setSelectedUser({...selectedUser, goalJob: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Experience Level</label>
                    <select
                      value={selectedUser.experienceLevel || 'beginner'}
                      onChange={(e) => setSelectedUser({...selectedUser, experienceLevel: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800 text-sm bg-white"
                    >
                      <option value="beginner">Beginner (0-1 years)</option>
                      <option value="intermediate">Intermediate (2-4 years)</option>
                      <option value="advanced">Advanced (5+ years)</option>
                    </select>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 pt-3">
                    <button
                      onClick={async () => {
                        try {
                          await adminAPI.updateUser(selectedUser._id, {
                            skills: selectedUser.skills,
                            interests: selectedUser.interests,
                            goalJob: selectedUser.goalJob,
                            experienceLevel: selectedUser.experienceLevel,
                          });
                          alert('User updated successfully!');
                          fetchUsers();
                          setShowUserModal(false);
                          setSelectedUser(null);
                          setRecommendations(null);
                        } catch (error) {
                          alert('Failed to update user');
                        }
                      }}
                      className="flex-1 px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-700 transition"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setShowUserModal(false);
                        setShowDeleteModal(selectedUser);
                      }}
                      className="flex-1 px-4 py-2 border border-red-300 text-red-600 text-sm rounded-lg hover:bg-red-50 transition"
                    >
                      Delete User
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal - Responsive */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-5 sm:p-6 max-w-md w-full">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Confirm Deletion</h3>
              <p className="text-gray-500 text-sm mb-6">
                Are you sure you want to delete this user? All their data will be permanently removed.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteUser(showDeleteModal._id)}
                  className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition"
                >
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;