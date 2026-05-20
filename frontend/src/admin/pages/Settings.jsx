// frontend/src/admin/pages/Settings.jsx
import React, { useState } from 'react';

const Settings = () => {
  const [adminKey, setAdminKey] = useState('');

  const handleUpdateAdminKey = () => {
    alert('Admin key update feature will be implemented in next version.\n\nDefault key: admin123');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure your admin preferences</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admin Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">Admin Security</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Admin Key
            </label>
            <input
              type="password"
              value="admin123"
              disabled
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">Default admin key for development</p>
          </div>
          
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              New Admin Key
            </label>
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Enter new admin key"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 text-sm"
            />
          </div>
          
          <button
            onClick={handleUpdateAdminKey}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition text-sm font-medium"
          >
            Update Admin Key
          </button>
        </div>
        
        {/* System Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">System Information</h2>
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Version</span>
              <span className="font-medium text-gray-800">2.0.0</span>
            </div>
            <div className="flex flex-wrap justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Milestone</span>
              <span className="font-medium text-gray-800">2 - Career Matching & Admin Panel</span>
            </div>
            <div className="flex flex-wrap justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Database</span>
              <span className="font-medium text-gray-800">MongoDB</span>
            </div>
            <div className="flex flex-wrap justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Backend</span>
              <span className="font-medium text-gray-800">Node.js + Express</span>
            </div>
            <div className="flex flex-wrap justify-between py-2">
              <span className="text-gray-500">Frontend</span>
              <span className="font-medium text-gray-800">React + Tailwind CSS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;