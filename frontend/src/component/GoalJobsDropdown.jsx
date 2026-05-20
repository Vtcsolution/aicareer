// frontend/src/component/GoalJobsDropdown.jsx
import React, { useState, useEffect, useRef } from 'react';

const GoalJobsDropdown = ({ value, onChange, placeholder, disabled, goalJobsList = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredJobs = goalJobsList.filter(job =>
    job.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectJob = (job) => {
    onChange({ target: { name: 'goalJob', value: job } });
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div onClick={() => !disabled && setIsOpen(!isOpen)} className={`w-full px-3 py-2 border border-gray-300 rounded-md cursor-pointer bg-white ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}>
        <div className="flex justify-between items-center">
          <span className={value ? 'text-gray-900' : 'text-gray-500'}>
            {value || placeholder || 'Select target position...'}
          </span>
          <svg className={`w-4 h-4 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="p-2 border-b border-gray-200">
            <input type="text" className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm" placeholder="Search positions..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job, index) => (
                <div key={index} className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm" onClick={() => handleSelectJob(job)}>
                  {job}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-gray-500 text-sm">No matching positions found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalJobsDropdown;