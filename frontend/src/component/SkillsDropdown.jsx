// frontend/src/components/SkillsDropdown.jsx
import React, { useState, useEffect, useRef } from 'react';

const SkillsDropdown = ({ value, onChange, placeholder, disabled, skillsList = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Initialize selected skills from value prop
    if (value) {
      const skills = value.split(',').map(s => s.trim()).filter(s => s);
      setSelectedSkills(skills);
    }
  }, [value]);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter skills based on search term
  const filteredSkills = skillsList.filter(skill =>
    skill.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedSkills.includes(skill)
  );

  const handleSelectSkill = (skill) => {
    const newSelectedSkills = [...selectedSkills, skill];
    setSelectedSkills(newSelectedSkills);
    onChange({ target: { name: 'skills', value: newSelectedSkills.join(', ') } });
    setSearchTerm('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    const newSelectedSkills = selectedSkills.filter(skill => skill !== skillToRemove);
    setSelectedSkills(newSelectedSkills);
    onChange({ target: { name: 'skills', value: newSelectedSkills.join(', ') } });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Selected Skills Tags */}
      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedSkills.map((skill, index) => (
            <span
              key={index}
              className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center gap-2"
            >
              {skill}
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Dropdown Button / Input */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 cursor-pointer bg-white ${
          disabled ? 'bg-gray-100 cursor-not-allowed' : ''
        }`}
      >
        <div className="flex justify-between items-center">
          <span className="text-gray-500">
            {selectedSkills.length === 0 ? placeholder || 'Select skills...' : `${selectedSkills.length} skill(s) selected`}
          </span>
          <svg
            className={`w-4 h-4 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          {/* Search Input */}
          <div className="p-2 border-b border-gray-200">
            <input
              type="text"
              className="w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 text-sm"
              placeholder="Search skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
          
          {/* Skills List */}
          <div className="max-h-60 overflow-y-auto">
            {filteredSkills.length > 0 ? (
              filteredSkills.map((skill, index) => (
                <div
                  key={index}
                  className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                  onClick={() => handleSelectSkill(skill)}
                >
                  {skill}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-gray-500 text-sm">
                {searchTerm ? 'No matching skills found' : 'No skills available'}
              </div>
            )}
          </div>
          
          {/* Footer */}
          {selectedSkills.length > 0 && (
            <div className="p-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setSelectedSkills([]);
                  onChange({ target: { name: 'skills', value: '' } });
                  setIsOpen(false);
                }}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillsDropdown;