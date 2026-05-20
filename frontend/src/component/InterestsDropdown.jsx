// frontend/src/component/InterestsDropdown.jsx
import React, { useState, useEffect, useRef } from 'react';

const InterestsDropdown = ({ value, onChange, placeholder, disabled, interestsList = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (value) {
      const interests = value.split(',').map(s => s.trim()).filter(s => s);
      setSelectedInterests(interests);
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredInterests = interestsList.filter(interest =>
    interest.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedInterests.includes(interest)
  );

  const handleSelectInterest = (interest) => {
    const newSelectedInterests = [...selectedInterests, interest];
    setSelectedInterests(newSelectedInterests);
    onChange({ target: { name: 'interests', value: newSelectedInterests.join(', ') } });
    setSearchTerm('');
  };

  const handleRemoveInterest = (interestToRemove) => {
    const newSelectedInterests = selectedInterests.filter(interest => interest !== interestToRemove);
    setSelectedInterests(newSelectedInterests);
    onChange({ target: { name: 'interests', value: newSelectedInterests.join(', ') } });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {selectedInterests.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedInterests.map((interest, index) => (
            <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
              {interest}
              <button type="button" onClick={() => handleRemoveInterest(interest)} className="text-red-500 hover:text-red-700">×</button>
            </span>
          ))}
        </div>
      )}

      <div onClick={() => !disabled && setIsOpen(!isOpen)} className={`w-full px-3 py-2 border border-gray-300 rounded-md cursor-pointer bg-white ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">{selectedInterests.length === 0 ? placeholder || 'Select interests...' : `${selectedInterests.length} interest(s) selected`}</span>
          <svg className={`w-4 h-4 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="p-2 border-b border-gray-200">
            <input type="text" className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm" placeholder="Search interests..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredInterests.length > 0 ? (
              filteredInterests.map((interest, index) => (
                <div key={index} className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm" onClick={() => handleSelectInterest(interest)}>
                  {interest}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-gray-500 text-sm">No matching interests found</div>
            )}
          </div>
          {selectedInterests.length > 0 && (
            <div className="p-2 border-t border-gray-200">
              <button type="button" onClick={() => { setSelectedInterests([]); onChange({ target: { name: 'interests', value: '' } }); setIsOpen(false); }} className="text-xs text-red-600 hover:text-red-800">Clear all</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InterestsDropdown;