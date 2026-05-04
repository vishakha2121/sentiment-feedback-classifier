import React, { useState, useEffect } from 'react';
import ErrorAlert from '../components/Common/ErrorAlert';

const Settings = () => {
  const [settings, setSettings] = useState({
    theme: localStorage.getItem('theme') || 'light',
    notifications: true,
    autoRefresh: true,
    refreshInterval: 30,
    defaultTimeRange: 30,
    itemsPerPage: 20,
    emailNotifications: false,
    soundAlerts: false,
    compactView: false
  });
  
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    }
  }, []);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    try {
      // Save theme
      if (settings.theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      localStorage.setItem('theme', settings.theme);
      
      // Save all settings
      localStorage.setItem('appSettings', JSON.stringify(settings));
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError('Failed to save settings');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleReset = () => {
    const defaultSettings = {
      theme: 'light',
      notifications: true,
      autoRefresh: true,
      refreshInterval: 30,
      defaultTimeRange: 30,
      itemsPerPage: 20,
      emailNotifications: false,
      soundAlerts: false,
      compactView: false
    };
    setSettings(defaultSettings);
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    localStorage.setItem('appSettings', JSON.stringify(defaultSettings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const refreshIntervals = [
    { value: 15, label: '15 seconds' },
    { value: 30, label: '30 seconds' },
    { value: 60, label: '1 minute' },
    { value: 300, label: '5 minutes' }
  ];

  const timeRanges = [
    { value: 7, label: 'Last 7 days' },
    { value: 30, label: 'Last 30 days' },
    { value: 90, label: 'Last 90 days' },
    { value: 365, label: 'Last year' }
  ];

  const pageSizes = [10, 20, 50, 100];

  return (
    <div className="settings-page">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">
          <span className="title-icon">⚙️</span>
          Settings
        </h1>
        <p className="page-description">
          Customize your application preferences and display options
        </p>
      </div>

      {/* Save Confirmation */}
      {saved && (
        <div className="save-confirmation">
          <span className="save-icon">✅</span>
          Settings saved successfully!
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <ErrorAlert message={error} type="error" onClose={() => setError(null)} />
      )}

      <div className="settings-container">
        {/* Appearance Settings */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">🎨</div>
            <div className="section-info">
              <h2 className="section-title">Appearance</h2>
              <p className="section-description">Customize how the application looks</p>
            </div>
          </div>
          <div className="settings-content">
            <div className="setting-item">
              <label className="setting-label">Theme</label>
              <div className="theme-options">
                <button
                  className={`theme-option ${settings.theme === 'light' ? 'active' : ''}`}
                  onClick={() => handleChange('theme', 'light')}
                >
                  <span className="theme-icon">☀️</span>
                  <span>Light</span>
                </button>
                <button
                  className={`theme-option ${settings.theme === 'dark' ? 'active' : ''}`}
                  onClick={() => handleChange('theme', 'dark')}
                >
                  <span className="theme-icon">🌙</span>
                  <span>Dark</span>
                </button>
              </div>
            </div>

            <div className="setting-item">
              <label className="setting-label">
                <input
                  type="checkbox"
                  checked={settings.compactView}
                  onChange={(e) => handleChange('compactView', e.target.checked)}
                  className="setting-checkbox"
                />
                Compact View
              </label>
              <span className="setting-hint">Show more items per row with reduced spacing</span>
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">📊</div>
            <div className="section-info">
              <h2 className="section-title">Display Preferences</h2>
              <p className="section-description">Configure how data is displayed</p>
            </div>
          </div>
          <div className="settings-content">
            <div className="setting-item">
              <label className="setting-label">Default Time Range</label>
              <select
                value={settings.defaultTimeRange}
                onChange={(e) => handleChange('defaultTimeRange', parseInt(e.target.value))}
                className="setting-select"
              >
                {timeRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </div>

            <div className="setting-item">
              <label className="setting-label">Items Per Page</label>
              <select
                value={settings.itemsPerPage}
                onChange={(e) => handleChange('itemsPerPage', parseInt(e.target.value))}
                className="setting-select"
              >
                {pageSizes.map(size => (
                  <option key={size} value={size}>{size} items</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">🔔</div>
            <div className="section-info">
              <h2 className="section-title">Notifications</h2>
              <p className="section-description">Control your notification preferences</p>
            </div>
          </div>
          <div className="settings-content">
            <div className="setting-item">
              <label className="setting-label">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleChange('notifications', e.target.checked)}
                  className="setting-checkbox"
                />
                Enable Notifications
              </label>
              <span className="setting-hint">Receive alerts for new urgent feedback</span>
            </div>

            <div className="setting-item">
              <label className="setting-label">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                  className="setting-checkbox"
                />
                Email Notifications
              </label>
              <span className="setting-hint">Get daily summary reports via email</span>
            </div>

            <div className="setting-item">
              <label className="setting-label">
                <input
                  type="checkbox"
                  checked={settings.soundAlerts}
                  onChange={(e) => handleChange('soundAlerts', e.target.checked)}
                  className="setting-checkbox"
                />
                Sound Alerts
              </label>
              <span className="setting-hint">Play sound for critical priority issues</span>
            </div>
          </div>
        </div>

        {/* Data Settings */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">🔄</div>
            <div className="section-info">
              <h2 className="section-title">Data & Refresh</h2>
              <p className="section-description">Configure data refresh and update settings</p>
            </div>
          </div>
          <div className="settings-content">
            <div className="setting-item">
              <label className="setting-label">
                <input
                  type="checkbox"
                  checked={settings.autoRefresh}
                  onChange={(e) => handleChange('autoRefresh', e.target.checked)}
                  className="setting-checkbox"
                />
                Auto-refresh Dashboard
              </label>
            </div>

            {settings.autoRefresh && (
              <div className="setting-item">
                <label className="setting-label">Refresh Interval</label>
                <select
                  value={settings.refreshInterval}
                  onChange={(e) => handleChange('refreshInterval', parseInt(e.target.value))}
                  className="setting-select"
                >
                  {refreshIntervals.map(interval => (
                    <option key={interval.value} value={interval.value}>{interval.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* About Section */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">ℹ️</div>
            <div className="section-info">
              <h2 className="section-title">About</h2>
              <p className="section-description">Application information</p>
            </div>
          </div>
          <div className="settings-content">
            <div className="about-info">
              <div className="about-item">
                <span className="about-label">Version</span>
                <span className="about-value">1.0.0</span>
              </div>
              <div className="about-item">
                <span className="about-label">API Status</span>
                <span className="about-value status-connected">Connected</span>
              </div>
              <div className="about-item">
                <span className="about-label">Environment</span>
                <span className="about-value">Development</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="settings-actions">
          <button className="btn-reset" onClick={handleReset}>
            Reset to Defaults
          </button>
          <button className="btn-save" onClick={handleSave}>
            Save Settings
          </button>
        </div>
      </div>

      <style jsx>{`
        .settings-page {
          padding: 1.5rem;
          max-width: 900px;
          margin: 0 auto;
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .page-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .title-icon {
          font-size: 1.75rem;
        }

        .page-description {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .save-confirmation {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: var(--success-light);
          color: var(--success-dark);
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .settings-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .settings-section {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem;
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
        }

        .section-icon {
          font-size: 1.75rem;
        }

        .section-info {
          flex: 1;
        }

        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .section-description {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .settings-content {
          padding: 1.25rem;
        }

        .setting-item {
          margin-bottom: 1.25rem;
        }

        .setting-item:last-child {
          margin-bottom: 0;
        }

        .setting-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          cursor: pointer;
        }

        .setting-checkbox {
          width: 18px;
          height: 18px;
          cursor: pointer;
        }

        .setting-hint {
          display: block;
          font-size: 0.7rem;
          color: var(--text-tertiary);
          margin-top: 0.25rem;
        }

        .setting-select {
          width: 100%;
          max-width: 250px;
          padding: 0.5rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
        }

        .theme-options {
          display: flex;
          gap: 1rem;
        }

        .theme-option {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .theme-option:hover {
          background: var(--bg-secondary);
        }

        .theme-option.active {
          background: var(--primary-500);
          color: white;
          border-color: var(--primary-500);
        }

        .theme-icon {
          font-size: 1rem;
        }

        .about-info {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .about-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0;
          border-bottom: 1px solid var(--border-color);
        }

        .about-item:last-child {
          border-bottom: none;
        }

        .about-label {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .about-value {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-primary);
        }

        .status-connected {
          color: var(--success);
        }

        .settings-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          padding-top: 1rem;
        }

        .btn-reset,
        .btn-save {
          padding: 0.625rem 1.25rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .btn-reset {
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
        }

        .btn-reset:hover {
          background: var(--error-light);
          color: var(--error-dark);
          border-color: var(--error);
        }

        .btn-save {
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
          border: none;
        }

        .btn-save:hover {
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        @media (max-width: 768px) {
          .settings-page {
            padding: 1rem;
          }

          .theme-options {
            flex-direction: column;
          }

          .settings-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Settings;