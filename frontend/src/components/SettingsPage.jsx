import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './SettingsPage.css';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  // Profile settings
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    location: '',
    industry: '',
    experienceLevel: 'entry'
  });
  
  // Analysis preferences
  const [preferences, setPreferences] = useState({
    enableNotifications: true,
    autoSave: true,
    defaultJobDescription: '',
    preferredAnalysisDepth: 'comprehensive',
    showProgressTracking: true,
    enableAIInsights: true
  });
  
  // Account settings
  const [account, setAccount] = useState({
    currentPlan: 'free',
    usageLimit: 3,
    usedAnalyses: 0,
    nextBillingDate: null
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      // Load profile from localStorage or API
      const savedProfile = localStorage.getItem('userProfile');
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      
      // Load preferences
      const savedPreferences = localStorage.getItem('userPreferences');
      if (savedPreferences) {
        setPreferences(JSON.parse(savedPreferences));
      }
      
      // Load account info
      try {
        const response = await axios.get('http://localhost:5000/api/usage');
        if (response.data.success) {
          setAccount(prev => ({
            ...prev,
            usedAnalyses: response.data.used,
            usageLimit: response.data.limit
          }));
        }
      } catch (err) {
        console.log('Could not load usage data');
      }
      
    } catch (err) {
      setError('Failed to load user data');
    }
  };

  const handleProfileUpdate = async () => {
    try {
      setLoading(true);
      setError('');
      setMessage('');
      
      // Save to localStorage (in a real app, this would go to the backend)
      localStorage.setItem('userProfile', JSON.stringify(profile));
      
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
      
    } catch (err) {
      setError('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePreferencesUpdate = async () => {
    try {
      setLoading(true);
      setError('');
      setMessage('');
      
      localStorage.setItem('userPreferences', JSON.stringify(preferences));
      
      setMessage('Preferences updated successfully!');
      setTimeout(() => setMessage(''), 3000);
      
    } catch (err) {
      setError('Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');
    
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      setMessage('');
      
      // In a real app, this would call the backend API
      // await axios.post('/api/change-password', { currentPassword, newPassword });
      
      setMessage('Password changed successfully!');
      e.target.reset();
      setTimeout(() => setMessage(''), 3000);
      
    } catch (err) {
      setError('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const data = {
      profile,
      preferences,
      analysisHistory: localStorage.getItem('lastAnalysis') ? [JSON.parse(localStorage.getItem('lastAnalysis'))] : []
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume-analyzer-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    if (window.confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
      localStorage.removeItem('userProfile');
      localStorage.removeItem('userPreferences');
      localStorage.removeItem('lastAnalysis');
      setProfile({
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        location: '',
        industry: '',
        experienceLevel: 'entry'
      });
      setPreferences({
        enableNotifications: true,
        autoSave: true,
        defaultJobDescription: '',
        preferredAnalysisDepth: 'comprehensive',
        showProgressTracking: true,
        enableAIInsights: true
      });
      setMessage('All data cleared successfully!');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>Settings & Preferences</h1>
        <p>Customize your experience and manage your account</p>
      </div>

      {/* Tab Navigation */}
      <div className="settings-tabs">
        <button 
          className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          👤 Profile
        </button>
        <button 
          className={`tab-button ${activeTab === 'preferences' ? 'active' : ''}`}
          onClick={() => setActiveTab('preferences')}
        >
          ⚙️ Preferences
        </button>
        <button 
          className={`tab-button ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => setActiveTab('account')}
        >
          🔐 Account
        </button>
        <button 
          className={`tab-button ${activeTab === 'data' ? 'active' : ''}`}
          onClick={() => setActiveTab('data')}
        >
          📊 Data & Privacy
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="message success">
          {message}
        </div>
      )}
      
      {error && (
        <div className="message error">
          {error}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>Personal Information</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={profile.username}
                  onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="Enter username"
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter email"
                />
              </div>
              
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  value={profile.firstName}
                  onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Enter first name"
                />
              </div>
              
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  value={profile.lastName}
                  onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Enter last name"
                />
              </div>
              
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="City, Country"
                />
              </div>
              
              <div className="form-group">
                <label>Industry</label>
                <select
                  value={profile.industry}
                  onChange={(e) => setProfile(prev => ({ ...prev, industry: e.target.value }))}
                >
                  <option value="">Select industry</option>
                  <option value="technology">Technology</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="finance">Finance</option>
                  <option value="education">Education</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Experience Level</label>
                <select
                  value={profile.experienceLevel}
                  onChange={(e) => setProfile(prev => ({ ...prev, experienceLevel: e.target.value }))}
                >
                  <option value="entry">Entry Level (0-2 years)</option>
                  <option value="mid">Mid Level (3-7 years)</option>
                  <option value="senior">Senior Level (8+ years)</option>
                  <option value="executive">Executive Level</option>
                </select>
              </div>
            </div>
            
            <button 
              onClick={handleProfileUpdate}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>Analysis Preferences</h2>
            <div className="preferences-grid">
              <div className="preference-item">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={preferences.enableNotifications}
                    onChange={(e) => setPreferences(prev => ({ ...prev, enableNotifications: e.target.checked }))}
                  />
                  <span className="toggle-slider"></span>
                  Enable Notifications
                </label>
                <p>Receive alerts about analysis completion and updates</p>
              </div>
              
              <div className="preference-item">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={preferences.autoSave}
                    onChange={(e) => setPreferences(prev => ({ ...prev, autoSave: e.target.checked }))}
                  />
                  <span className="toggle-slider"></span>
                  Auto-save Analysis
                </label>
                <p>Automatically save analysis results to your account</p>
              </div>
              
              <div className="preference-item">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={preferences.showProgressTracking}
                    onChange={(e) => setPreferences(prev => ({ ...prev, showProgressTracking: e.target.checked }))}
                  />
                  <span className="toggle-slider"></span>
                  Show Progress Tracking
                </label>
                <p>Display progress charts and improvement trends</p>
              </div>
              
              <div className="preference-item">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={preferences.enableAIInsights}
                    onChange={(e) => setPreferences(prev => ({ ...prev, enableAIInsights: e.target.checked }))}
                  />
                  <span className="toggle-slider"></span>
                  Enable AI Insights
                </label>
                <p>Use advanced AI for deeper analysis and recommendations</p>
              </div>
            </div>
            
            <div className="form-group">
              <label>Default Job Description Template</label>
              <textarea
                value={preferences.defaultJobDescription}
                onChange={(e) => setPreferences(prev => ({ ...prev, defaultJobDescription: e.target.value }))}
                placeholder="Enter a default job description template for analysis..."
                rows={4}
              />
            </div>
            
            <div className="form-group">
              <label>Preferred Analysis Depth</label>
              <select
                value={preferences.preferredAnalysisDepth}
                onChange={(e) => setPreferences(prev => ({ ...prev, preferredAnalysisDepth: e.target.value }))}
              >
                <option value="basic">Basic (Essential checks only)</option>
                <option value="standard">Standard (Recommended)</option>
                <option value="comprehensive">Comprehensive (Deep analysis)</option>
              </select>
            </div>
            
            <button 
              onClick={handlePreferencesUpdate}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Updating...' : 'Update Preferences'}
            </button>
          </div>
        </div>
      )}

      {/* Account Tab */}
      {activeTab === 'account' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>Account Information</h2>
            <div className="account-info">
              <div className="info-card">
                <h3>Current Plan</h3>
                <div className="plan-details">
                  <span className="plan-name">{account.currentPlan.toUpperCase()}</span>
                  <span className="plan-status">Active</span>
                </div>
                <div className="usage-info">
                  <p>Analyses used: {account.usedAnalyses}/{account.usageLimit}</p>
                  {account.nextBillingDate && (
                    <p>Next billing: {new Date(account.nextBillingDate).toLocaleDateString()}</p>
                  )}
                </div>
                <Link to="/pricing" className="btn-ghost">Upgrade Plan</Link>
              </div>
            </div>
            
            <div className="settings-section">
              <h2>Change Password</h2>
              <form onSubmit={handlePasswordChange} className="password-form">
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    required
                    placeholder="Enter current password"
                  />
                </div>
                
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    required
                    placeholder="Enter new password"
                  />
                </div>
                
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    placeholder="Confirm new password"
                  />
                </div>
                
                <button 
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Data & Privacy Tab */}
      {activeTab === 'data' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>Data Management</h2>
            <div className="data-actions">
              <div className="action-card">
                <h3>Export Your Data</h3>
                <p>Download all your analysis data, preferences, and profile information</p>
                <button onClick={exportData} className="btn-ghost">
                  📥 Export Data
                </button>
              </div>
              
              <div className="action-card">
                <h3>Clear All Data</h3>
                <p>Permanently delete all your data from this application</p>
                <button onClick={clearData} className="btn-danger">
                  🗑️ Clear Data
                </button>
              </div>
            </div>
            
            <div className="privacy-info">
              <h3>Privacy & Security</h3>
              <ul>
                <li>Your resume files are processed securely and deleted after analysis</li>
                <li>Analysis results are stored locally and can be exported</li>
                <li>We do not share your personal information with third parties</li>
                <li>You can request data deletion at any time</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
