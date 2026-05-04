import React, { useState } from 'react';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateLogin = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateSignup = () => {
    const newErrors = {};
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const isValid = isLogin ? validateLogin() : validateSignup();
    if (!isValid) return;
    
    setLoading(true);
    setError(null);
    
    // Simulate API call
    setTimeout(() => {
      if (isLogin) {
        // Demo login - accept any email/password
        if (formData.email && formData.password) {
          if (onLogin) {
            onLogin(formData.email, formData.password);
          }
        } else {
          setError('Invalid credentials');
        }
      } else {
        // Demo signup - creates account
        if (onLogin) {
          onLogin(formData.email, formData.password);
        }
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Logo Section */}
        <div className="logo-section">
          <div className="logo">
            <svg width="60" height="60" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="45" fill="url(#grad)" stroke="white" strokeWidth="2"/>
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1"/>
                  <stop offset="100%" stopColor="#8b5cf6"/>
                </linearGradient>
              </defs>
              <circle cx="38" cy="42" r="4" fill="white"/>
              <circle cx="62" cy="42" r="4" fill="white"/>
              <path d="M35 58 Q50 72 65 58" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 className="app-name">Sentiment AI</h1>
          <p className="app-tagline">Customer Feedback Classifier</p>
        </div>

        {/* Form Section */}
        <div className="form-section">
          <div className="form-header">
            <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <p>{isLogin ? 'Sign in to access your dashboard' : 'Get started with Sentiment AI'}</p>
          </div>

          {error && (
            <div className="error-banner">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Username</label>
                <div className="input-wrapper">
                  <span className="input-icon">👤</span>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    className={`form-input ${errors.username ? 'error' : ''}`}
                  />
                </div>
                {errors.username && <span className="error-text">{errors.username}</span>}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-wrapper">
                <span className="input-icon">📧</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                />
              </div>
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                />
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <div className="input-wrapper">
                  <span className="input-icon">✓</span>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                  />
                </div>
                {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {isLogin ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>{isLogin ? 'Sign In' : 'Create Account'}</>
              )}
            </button>
          </form>

          <div className="form-footer">
            <p>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                className="switch-mode-btn"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setFormData({
                    email: '',
                    password: '',
                    username: '',
                    confirmPassword: ''
                  });
                  setErrors({});
                }}
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          {/* Demo Credentials Notice */}
          <div className="demo-notice">
            <p>Demo Credentials (for testing):</p>
            <p>Email: any@example.com | Password: any</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 1rem;
        }

        .login-container {
          background: white;
          border-radius: 24px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          width: 100%;
          max-width: 450px;
          overflow: hidden;
          animation: slideUp 0.4s ease-out;
        }

        [data-theme="dark"] .login-container {
          background: #1f2937;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .logo-section {
          text-align: center;
          padding: 2rem 1.5rem 1rem;
          background: linear-gradient(135deg, #eef2ff, #ede9fe);
        }

        [data-theme="dark"] .logo-section {
          background: linear-gradient(135deg, #312e81, #4c1d95);
        }

        .logo {
          display: inline-block;
          margin-bottom: 1rem;
        }

        .app-name {
          font-size: 1.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #4f46e5, #7c3aed);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          margin-bottom: 0.25rem;
        }

        .app-tagline {
          font-size: 0.75rem;
          color: #6b7280;
        }

        [data-theme="dark"] .app-tagline {
          color: #9ca3af;
        }

        .form-section {
          padding: 2rem;
        }

        .form-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .form-header h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #111827;
          margin-bottom: 0.5rem;
        }

        [data-theme="dark"] .form-header h2 {
          color: #f9fafb;
        }

        .form-header p {
          font-size: 0.875rem;
          color: #6b7280;
        }

        [data-theme="dark"] .form-header p {
          color: #9ca3af;
        }

        .error-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: #fee2e2;
          color: #dc2626;
          border-radius: 8px;
          margin-bottom: 1rem;
          font-size: 0.875rem;
        }

        .form-group {
          margin-bottom: 1.25rem;
        }

        .form-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        [data-theme="dark"] .form-label {
          color: #d1d5db;
        }

        .input-wrapper {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          font-size: 1rem;
          color: #9ca3af;
        }

        .form-input {
          width: 100%;
          padding: 0.625rem 0.875rem 0.625rem 2.5rem;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          color: #111827;
          font-size: 0.875rem;
          transition: all 0.15s;
        }

        [data-theme="dark"] .form-input {
          background: #374151;
          border-color: #4b5563;
          color: #f9fafb;
        }

        .form-input:focus {
          outline: none;
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .form-input.error {
          border-color: #ef4444;
        }

        .error-text {
          display: block;
          font-size: 0.7rem;
          color: #ef4444;
          margin-top: 0.25rem;
        }

        .submit-btn {
          width: 100%;
          padding: 0.75rem;
          background: linear-gradient(135deg, #4f46e5, #7c3aed);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .form-footer {
          text-align: center;
          margin-top: 1.5rem;
          padding-top: 1rem;
          border-top: 1px solid #e5e7eb;
        }

        [data-theme="dark"] .form-footer {
          border-top-color: #374151;
        }

        .form-footer p {
          font-size: 0.875rem;
          color: #6b7280;
        }

        [data-theme="dark"] .form-footer p {
          color: #9ca3af;
        }

        .switch-mode-btn {
          background: none;
          border: none;
          color: #4f46e5;
          font-weight: 500;
          cursor: pointer;
          text-decoration: underline;
        }

        .demo-notice {
          margin-top: 1.5rem;
          padding: 0.75rem;
          background: #f3f4f6;
          border-radius: 8px;
          text-align: center;
        }

        [data-theme="dark"] .demo-notice {
          background: #374151;
        }

        .demo-notice p {
          font-size: 0.7rem;
          color: #6b7280;
          margin: 0;
        }

        [data-theme="dark"] .demo-notice p {
          color: #9ca3af;
        }

        @media (max-width: 480px) {
          .form-section {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;