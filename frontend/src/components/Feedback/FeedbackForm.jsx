import React, { useState } from 'react';
import axios from 'axios';

const FeedbackForm = ({ onSuccess, onError, initialData = null }) => {
  const [formData, setFormData] = useState({
    customer_name: initialData?.customer_name || '',
    customer_email: initialData?.customer_email || '',
    feedback_text: initialData?.feedback_text || '',
    category: initialData?.category || ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const categories = [
    { value: '', label: 'Select Category', icon: '📁' },
    { value: 'product', label: 'Product', icon: '📦' },
    { value: 'service', label: 'Service', icon: '🛎️' },
    { value: 'billing', label: 'Billing', icon: '💰' },
    { value: 'support', label: 'Support', icon: '🎧' },
    { value: 'bug', label: 'Bug Report', icon: '🐛' },
    { value: 'feature_request', label: 'Feature Request', icon: '💡' },
    { value: 'other', label: 'Other', icon: '📝' }
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.feedback_text.trim()) {
      newErrors.feedback_text = 'Feedback text is required';
    } else if (formData.feedback_text.length < 3) {
      newErrors.feedback_text = 'Feedback must be at least 3 characters';
    } else if (formData.feedback_text.length > 5000) {
      newErrors.feedback_text = 'Feedback cannot exceed 5000 characters';
    }
    
    if (formData.customer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customer_email)) {
      newErrors.customer_email = 'Invalid email format';
    }
    
    if (formData.customer_name && formData.customer_name.length > 100) {
      newErrors.customer_name = 'Name cannot exceed 100 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setAnalysisResult(null);
    
    try {
      const response = await axios.post('http://localhost:8000/api/feedback/', formData);
      
      if (response.data.success) {
        setAnalysisResult(response.data.data);
        setShowPreview(true);
        
        if (onSuccess) {
          onSuccess(response.data.data);
        }
        
        // Reset form after successful submission if not editing
        if (!initialData) {
          setFormData({
            customer_name: '',
            customer_email: '',
            feedback_text: '',
            category: ''
          });
        }
      }
    } catch (error) {
      console.error('Submission error:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to submit feedback';
      setErrors({ submit: errorMessage });
      if (onError) onError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      customer_name: '',
      customer_email: '',
      feedback_text: '',
      category: ''
    });
    setErrors({});
    setAnalysisResult(null);
    setShowPreview(false);
  };

  const getSentimentBadge = (sentiment) => {
    const badges = {
      positive: { icon: '😊', label: 'Positive', color: '#10b981', bg: '#d1fae5' },
      negative: { icon: '😞', label: 'Negative', color: '#ef4444', bg: '#fee2e2' },
      neutral: { icon: '😐', label: 'Neutral', color: '#6b7280', bg: '#f3f4f6' },
      mixed: { icon: '🤔', label: 'Mixed', color: '#f59e0b', bg: '#fef3c7' }
    };
    return badges[sentiment] || badges.neutral;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      P0: { label: 'Critical', color: '#ef4444', bg: '#fee2e2' },
      P1: { label: 'High', color: '#f97316', bg: '#ffedd5' },
      P2: { label: 'Medium', color: '#f59e0b', bg: '#fef3c7' },
      P3: { label: 'Low', color: '#10b981', bg: '#d1fae5' }
    };
    return badges[priority] || badges.P3;
  };

  return (
    <div className="feedback-form-container">
      <div className="form-header">
        <h2 className="form-title">
          <span className="title-icon">📝</span>
          {initialData ? 'Edit Feedback' : 'Submit New Feedback'}
        </h2>
        <p className="form-description">
          Share your feedback and get AI-powered sentiment analysis and priority classification
        </p>
      </div>

      <div className="form-layout">
        {/* Form Section */}
        <div className={`form-section ${showPreview ? 'with-preview' : ''}`}>
          <form onSubmit={handleSubmit} className="feedback-form">
            {/* Customer Name */}
            <div className="form-group">
              <label className="form-label">
                <span className="label-icon">👤</span>
                Customer Name (Optional)
              </label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Enter customer name"
                className={`form-input ${errors.customer_name ? 'error' : ''}`}
                maxLength="100"
              />
              {errors.customer_name && <span className="error-message">{errors.customer_name}</span>}
            </div>

            {/* Customer Email */}
            <div className="form-group">
              <label className="form-label">
                <span className="label-icon">📧</span>
                Customer Email (Optional)
              </label>
              <input
                type="email"
                name="customer_email"
                value={formData.customer_email}
                onChange={handleChange}
                placeholder="customer@example.com"
                className={`form-input ${errors.customer_email ? 'error' : ''}`}
              />
              {errors.customer_email && <span className="error-message">{errors.customer_email}</span>}
            </div>

            {/* Category */}
            <div className="form-group">
              <label className="form-label">
                <span className="label-icon">🏷️</span>
                Category (Optional)
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-select"
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Feedback Text */}
            <div className="form-group">
              <label className="form-label required">
                <span className="label-icon">💬</span>
                Feedback Text
              </label>
              <textarea
                name="feedback_text"
                value={formData.feedback_text}
                onChange={handleChange}
                placeholder="Please share your feedback in detail..."
                className={`form-textarea ${errors.feedback_text ? 'error' : ''}`}
                rows="6"
                maxLength="5000"
              />
              <div className="textarea-footer">
                <span className={`char-count ${formData.feedback_text.length > 4500 ? 'warning' : ''}`}>
                  {formData.feedback_text.length} / 5000 characters
                </span>
                {errors.feedback_text && <span className="error-message">{errors.feedback_text}</span>}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="form-actions">
              <button
                type="button"
                onClick={handleReset}
                className="btn-secondary"
                disabled={isSubmitting}
              >
                Reset
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner"></span>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <span>🚀</span>
                    Submit & Analyze
                  </>
                )}
              </button>
            </div>

            {errors.submit && (
              <div className="error-banner">
                <span>⚠️</span>
                {errors.submit}
              </div>
            )}
          </form>
        </div>

        {/* Preview Section */}
        {showPreview && analysisResult && (
          <div className="preview-section slide-in-right">
            <div className="preview-header">
              <h3>Analysis Result</h3>
              <button 
                className="close-preview" 
                onClick={() => setShowPreview(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="preview-content">
              {/* Sentiment Badge */}
              <div className="result-card">
                <div className="result-label">Sentiment</div>
                <div 
                  className="sentiment-badge"
                  style={{
                    background: getSentimentBadge(analysisResult.sentiment).bg,
                    color: getSentimentBadge(analysisResult.sentiment).color
                  }}
                >
                  <span>{getSentimentBadge(analysisResult.sentiment).icon}</span>
                  <span>{getSentimentBadge(analysisResult.sentiment).label}</span>
                </div>
                <div className="result-score">
                  Score: {(analysisResult.sentiment_score * 100).toFixed(1)}%
                </div>
              </div>

              {/* Priority Badge */}
              <div className="result-card">
                <div className="result-label">Priority</div>
                <div 
                  className="priority-badge"
                  style={{
                    background: getPriorityBadge(analysisResult.priority).bg,
                    color: getPriorityBadge(analysisResult.priority).color
                  }}
                >
                  {analysisResult.priority} - {getPriorityBadge(analysisResult.priority).label}
                </div>
                {analysisResult.priority_reason && (
                  <div className="priority-reason">{analysisResult.priority_reason}</div>
                )}
              </div>

              {/* Key Phrases */}
              {analysisResult.key_phrases && analysisResult.key_phrases.length > 0 && (
                <div className="result-card">
                  <div className="result-label">Key Phrases</div>
                  <div className="key-phrases">
                    {analysisResult.key_phrases.map((phrase, idx) => (
                      <span key={idx} className="key-phrase">
                        {phrase}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actionable Insights */}
              {analysisResult.actionable_insights && analysisResult.actionable_insights.length > 0 && (
                <div className="result-card">
                  <div className="result-label">Actionable Insights</div>
                  <ul className="insights-list">
                    {analysisResult.actionable_insights.map((insight, idx) => (
                      <li key={idx}>
                        <span className="insight-icon">✓</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Complaint Type */}
              {analysisResult.complaint_type && (
                <div className="result-card">
                  <div className="result-label">Complaint Type</div>
                  <div className="complaint-type">
                    <span className="type-icon">
                      {analysisResult.complaint_type === 'bug' && '🐛'}
                      {analysisResult.complaint_type === 'feature_request' && '💡'}
                      {analysisResult.complaint_type === 'support' && '🎧'}
                      {analysisResult.complaint_type === 'billing' && '💰'}
                      {analysisResult.complaint_type === 'other' && '📝'}
                    </span>
                    {analysisResult.complaint_type.replace('_', ' ').toUpperCase()}
                  </div>
                </div>
              )}
            </div>

            <div className="preview-footer">
              <button 
                className="btn-primary"
                onClick={() => {
                  setShowPreview(false);
                  if (onSuccess) onSuccess(analysisResult);
                }}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .feedback-form-container {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          box-shadow: var(--shadow-md);
        }

        .form-header {
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .form-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .title-icon {
          font-size: 1.5rem;
        }

        .form-description {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .form-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        .form-layout:has(.with-preview) {
          grid-template-columns: 1fr 1fr;
        }

        /* Form Styles */
        .form-group {
          margin-bottom: 1.25rem;
        }

        .form-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .form-label.required::after {
          content: '*';
          color: var(--error);
          margin-left: 0.25rem;
        }

        .label-icon {
          font-size: 1rem;
        }

        .form-input,
        .form-select,
        .form-textarea {
          width: 100%;
          padding: 0.625rem 0.875rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
          transition: all var(--transition-fast);
        }

        .form-input:focus,
        .form-select:focus,
        .form-textarea:focus {
          outline: none;
          border-color: var(--primary-500);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .form-input.error,
        .form-textarea.error {
          border-color: var(--error);
        }

        .form-textarea {
          resize: vertical;
          font-family: inherit;
        }

        .textarea-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 0.25rem;
        }

        .char-count {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .char-count.warning {
          color: var(--warning);
        }

        .error-message {
          font-size: 0.7rem;
          color: var(--error);
          margin-top: 0.25rem;
          display: block;
        }

        /* Buttons */
        .form-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .btn-primary,
        .btn-secondary {
          padding: 0.625rem 1.25rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
          border: none;
          flex: 1;
          justify-content: center;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .btn-secondary {
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }

        .btn-secondary:hover:not(:disabled) {
          background: var(--bg-secondary);
          color: var(--text-primary);
        }

        .btn-primary:disabled,
        .btn-secondary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .error-banner {
          margin-top: 1rem;
          padding: 0.75rem;
          background: var(--error-light);
          color: var(--error-dark);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
        }

        /* Preview Section */
        .preview-section {
          background: linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary));
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          border: 1px solid var(--border-color);
        }

        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        .preview-header h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .close-preview {
          background: none;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          color: var(--text-tertiary);
          transition: color var(--transition-fast);
        }

        .close-preview:hover {
          color: var(--error);
        }

        .preview-content {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          max-height: 500px;
          overflow-y: auto;
        }

        .result-card {
          background: var(--card-bg);
          border-radius: var(--radius-md);
          padding: 0.875rem;
        }

        .result-label {
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-tertiary);
          margin-bottom: 0.5rem;
        }

        .sentiment-badge,
        .priority-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.875rem;
          font-weight: 500;
        }

        .result-score {
          margin-top: 0.5rem;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .priority-reason {
          margin-top: 0.5rem;
          font-size: 0.7rem;
          color: var(--text-tertiary);
          line-height: 1.4;
        }

        .key-phrases {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .key-phrase {
          background: var(--bg-tertiary);
          padding: 0.25rem 0.625rem;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .insights-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .insights-list li {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          padding: 0.375rem 0;
          font-size: 0.8rem;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border-color);
        }

        .insights-list li:last-child {
          border-bottom: none;
        }

        .insight-icon {
          color: var(--success);
          font-weight: bold;
        }

        .complaint-type {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.75rem;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-primary);
        }

        .type-icon {
          font-size: 1rem;
        }

        .preview-footer {
          margin-top: 1rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-color);
        }

        .preview-footer .btn-primary {
          width: 100%;
        }

        /* Animations */
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .slide-in-right {
          animation: slideInRight 0.3s ease-out;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .form-layout:has(.with-preview) {
            grid-template-columns: 1fr;
          }

          .form-actions {
            flex-direction: column;
          }

          .preview-section {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 1000;
            border-radius: var(--radius-lg) var(--radius-lg) 0 0;
            max-height: 80vh;
            overflow-y: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default FeedbackForm;