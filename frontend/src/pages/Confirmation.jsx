// frontend/src/pages/Confirmation.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';

const Confirmation = ({ userProfile }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (userProfile && userProfile.profileId) {
      setProfile(userProfile);
    } else {
      const savedProfile = localStorage.getItem('careerCopilotProfile');
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
    }
  }, [userProfile]);

  const handleEdit = () => {
    if (profile) {
      navigate('/edit', { state: { profile } });
    }
  };

  const handleDelete = async () => {
    if (!profile || !profile.profileId) {
      alert('No profile found to delete');
      return;
    }
    
    setDeleting(true);
    try {
      await profileAPI.deleteProfile(profile.profileId);
      localStorage.removeItem('careerCopilotProfile');
      alert('Profile deleted successfully');
      navigate('/');
    } catch (error) {
      console.error('Error deleting profile:', error);
      alert('Failed to delete profile. Please try again.');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleContinue = () => {
    alert('Milestone 2 Features:\n\n' +
      '✓ Career matching based on your skills\n' +
      '✓ Skill gap analysis (missing skills)\n' +
      '✓ Basic results page');
  };

  if (!profile && !userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
        <div className="bg-white rounded-lg border border-gray-200 p-8 max-w-md w-full text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Profile</h2>
          <p className="text-gray-600">Please wait while we load your data...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
        <div className="bg-white rounded-lg border border-gray-200 p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Profile Found</h2>
          <p className="text-gray-600 mb-6">Please complete the assessment form first to create your career profile.</p>
          <button 
            onClick={() => navigate('/questions')}
            className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition"
          >
            Start Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile Complete</h1>
            <p className="text-gray-600">Your career profile has been saved successfully</p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Assessment Summary</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Skills</span>
                <span className="text-gray-900 font-medium">{profile.skills || 'Not specified'}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Interests</span>
                <span className="text-gray-900 font-medium">{profile.interests || 'Not specified'}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Target Position</span>
                <span className="text-gray-900 font-medium">{profile.goalJob || 'Not specified'}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Experience Level</span>
                <span className="text-gray-900 font-medium capitalize">{profile.experienceLevel || 'Not specified'}</span>
              </div>
              
              {profile.profileId && (
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Profile ID</span>
                  <span className="text-gray-500 text-sm font-mono">{profile.profileId}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button 
              onClick={handleEdit}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
              disabled={loading || deleting}
            >
              Edit Profile
            </button>
            
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50 transition"
              disabled={loading || deleting}
            >
              Delete Profile
            </button>
            
            <button 
              onClick={handleContinue}
              className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition"
            >
              Continue to Recommendations
            </button>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Confirm Deletion</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete your profile? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Confirmation;