// frontend/src/admin/components/AdminSidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';

const AdminSidebar = ({ isMobileOpen }) => {
  const menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard' },
    { path: '/admin/careers', label: 'Careers' },
    { path: '/admin/users', label: 'Users' },
      { path: '/admin/api-settings', label: 'API Settings' }, // Add this

    { path: '/admin/settings', label: 'Settings' },
  ];

  return (
    <aside className={`
      bg-white border-r border-gray-200 min-h-screen transition-all duration-300 ease-in-out
      ${isMobileOpen ? 'fixed inset-y-0 left-0 z-40 w-64 shadow-xl' : 'hidden lg:block w-64'}
    `}>
      <nav className="p-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              block px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium
              ${isActive 
                ? 'bg-gray-900 text-white' 
                : 'text-gray-700 hover:bg-gray-100'
              }
            `}
          >
            {item.label}
            {item.path === '/admin/careers' && (
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Live</span>
            )}
          </NavLink>
        ))}
      </nav>
      
      {/* Sidebar Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-500 text-center">
          <p>Version 2.0.0</p>
          <p className="mt-1">Career Copilot Platform</p>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;