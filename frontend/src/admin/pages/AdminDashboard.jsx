// frontend/src/admin/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../api/adminApi';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentCareers, setRecentCareers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchRecentCareers();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getDashboardStats();
      if (response.data.success) {
        setStats(response.data.stats);
        setRecentUsers(response.data.recentUsers || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentCareers = async () => {
    try {
      const response = await adminAPI.getCareers();
      if (response.data.success) {
        setRecentCareers(response.data.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching recent careers:', error);
    }
  };

  const handleCardClick = (type) => {
    if (type === 'totalUsers') {
      navigate('/admin/users');
    } else {
      navigate('/admin/careers');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800"></div>
          <p className="mt-4 text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Careers', value: stats?.totalCareers || 0, type: 'careers' },
    { title: 'Active Careers', value: stats?.activeCareers || 0, type: 'careers' },
    { title: 'Total Users', value: stats?.totalUsers || 0, type: 'users' },
    { title: 'Inactive Careers', value: stats?.inactiveCareers || 0, type: 'careers' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your career platform</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6 sm:mb-8">
        {statCards.map((card, index) => (
          <div 
            key={index}
            onClick={() => handleCardClick(card.type)}
            className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm cursor-pointer hover:shadow-md hover:border-gray-300 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs sm:text-sm font-medium">{card.title}</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className="bg-gray-100 w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center">
                <div className="text-gray-600 text-sm font-semibold">{card.value}</div>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">Click to view details →</p>
          </div>
        ))}
      </div>
      
      {/* Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm sm:text-base font-semibold text-gray-800">Recent Users</h2>
            <p className="text-xs text-gray-500 mt-0.5">Latest registered users</p>
          </div>
          <div className="overflow-x-auto">
            {recentUsers.length > 0 ? (
              <table className="w-full min-w-[500px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skills</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Goal Job</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentUsers.slice(0, 4).map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 sm:px-6 py-3 text-sm text-gray-700 max-w-[150px] truncate">{user.skills}</td>
                      <td className="px-4 sm:px-6 py-3 text-sm text-gray-500">{user.goalJob}</td>
                      <td className="px-4 sm:px-6 py-3 text-sm text-gray-400 whitespace-nowrap">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No users registered yet</p>
              </div>
            )}
          </div>
          <div className="px-4 sm:px-6 py-3 border-t border-gray-200 bg-gray-50">
            <button 
              onClick={() => navigate('/admin/users')}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              View All Users →
            </button>
          </div>
        </div>

        {/* Recent Careers */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm sm:text-base font-semibold text-gray-800">Recent Careers</h2>
            <p className="text-xs text-gray-500 mt-0.5">Latest added career paths</p>
          </div>
          <div className="overflow-x-auto">
            {recentCareers.length > 0 ? (
              <table className="w-full min-w-[500px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skills</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentCareers.slice(0, 4).map((career) => (
                    <tr key={career._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 sm:px-6 py-3 text-sm font-medium text-gray-800">{career.title}</td>
                      <td className="px-4 sm:px-6 py-3 text-sm text-gray-500">{career.requiredSkills?.length || 0} skills</td>
                      <td className="px-4 sm:px-6 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          career.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {career.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No careers added yet</p>
              </div>
            )}
          </div>
          <div className="px-4 sm:px-6 py-3 border-t border-gray-200 bg-gray-50 flex flex-wrap justify-between items-center gap-2">
            <button 
              onClick={() => navigate('/admin/careers')}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Manage Careers →
            </button>
            <button 
              onClick={() => navigate('/admin/careers/new')}
              className="text-xs bg-gray-800 text-white px-3 py-1.5 rounded-md hover:bg-gray-700"
            >
              + Add New
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/admin/careers/new')}
            className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-700 transition"
          >
            + Add New Career
          </button>
          <button
            onClick={() => navigate('/admin/users')}
            className="px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition"
          >
            View All Users
          </button>
          <button
            onClick={() => navigate('/admin/careers')}
            className="px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition"
          >
            Manage Careers
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;