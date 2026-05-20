// frontend/src/admin/pages/ApiSettings.jsx
import React, { useState, useEffect } from 'react';
import { adminAPI } from '../api/adminApi';

const ApiSettings = () => {
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [currentKeyMasked, setCurrentKeyMasked] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setFetching(true);
    try {
      const response = await adminAPI.getApiSettings();
      if (response.data.success) {
        setCurrentKeyMasked(response.data.data.geminiApiKey);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleUpdateApiKey = async () => {
    if (!geminiApiKey.trim()) {
      setError('Please enter a Gemini API key');
      return;
    }
    
    if (!geminiApiKey.startsWith('AIzaSy')) {
      setError('Invalid API key format. Key should start with AIzaSy');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    setTestResult(null);
    
    try {
      const response = await adminAPI.updateGeminiApiKey(geminiApiKey);
      
      if (response.data.success) {
        setSuccess('✅ API key saved successfully!');
        setCurrentKeyMasked(response.data.data.geminiApiKey);
        setTestResult(response.data.data.testResult);
        setGeminiApiKey('');
        
        // Show success message
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update API key');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800"></div>
          <p className="mt-4 text-gray-500">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">API Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure your Gemini API key for AI features</p>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl">
        {/* Current Key Status */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Current API Key Status</p>
              <p className="text-sm text-gray-600 mt-1">
                {currentKeyMasked && currentKeyMasked !== 'Not configured' ? (
                  <span className="text-green-600">✓ Key configured</span>
                ) : (
                  <span className="text-orange-600">⚠ No key configured</span>
                )}
              </p>
            </div>
            {currentKeyMasked && currentKeyMasked !== 'Not configured' && (
              <div className="bg-gray-200 rounded px-3 py-1">
                <code className="text-xs text-gray-700">{currentKeyMasked}</code>
              </div>
            )}
          </div>
        </div>
        
        {/* New Key Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            New Gemini API Key
          </label>
          <input
            type="password"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
            placeholder="Paste your Gemini API key here (starts with AIzaSy...)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">
            Don't have a key? <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Get one from Google AI Studio</a> (Free, takes 1 minute)
          </p>
        </div>
        
        {/* Messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}
        
        {testResult && !testResult.valid && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-700 text-sm">
              ⚠️ {testResult.message}
            </p>
            <p className="text-xs text-yellow-600 mt-1">
              The system will continue using fallback data until a valid key is provided.
            </p>
          </div>
        )}
        
        {/* Update Button */}
        <button
          onClick={handleUpdateApiKey}
          disabled={loading || !geminiApiKey}
          className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Testing & Saving...' : 'Save API Key'}
        </button>
        
        {/* Instructions */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-800 mb-2">How to get your Gemini API key:</h3>
          <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside">
            <li>Go to <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google AI Studio</a></li>
            <li>Sign in with your Google account</li>
            <li>Click <strong>"Create API Key"</strong></li>
            <li>Select <strong>"Create API key in new project"</strong></li>
            <li>Copy the key (starts with AIzaSy...)</li>
            <li>Paste it above and click <strong>"Save API Key"</strong></li>
          </ol>
          <p className="text-xs text-gray-500 mt-3">
            💡 <strong>Note:</strong> The free tier includes 1,500 requests per day. No credit card required for initial setup.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiSettings;