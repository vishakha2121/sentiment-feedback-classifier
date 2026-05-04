import React, { useState } from 'react';
import FeedbackForm from '../components/Feedback/FeedbackForm';
import FeedbackList from '../components/Feedback/FeedbackList';
import ErrorAlert from '../components/Common/ErrorAlert';

const FeedbackAnalyzer = () => {
  const [activeTab, setActiveTab] = useState('submit');
  const [successMessage, setSuccessMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleFormSuccess = (feedback) => {
    setSuccessMessage('Feedback submitted and analyzed successfully!');
    setTimeout(() => setSuccessMessage(null), 3000);
    // Switch to list tab to see the new feedback
    setTimeout(() => setActiveTab('list'), 1000);
  };

  const handleFormError = (error) => {
    setErrorMessage(error);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  return (
    <div className="feedback-analyzer-page">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">
          <span className="title-icon">🔍</span>
          Feedback Analyzer
        </h1>
        <p className="page-description">
          Submit customer feedback for AI-powered sentiment analysis and priority classification
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="success-message">
          <span className="success-icon">✅</span>
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <ErrorAlert message={errorMessage} type="error" onClose={() => setErrorMessage(null)} />
      )}

      {/* Tabs */}
      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'submit' ? 'active' : ''}`}
          onClick={() => setActiveTab('submit')}
        >
          <span className="tab-icon">📝</span>
          Submit Feedback
          <span className="tab-badge">AI Analysis</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <span className="tab-icon">📋</span>
          View All Feedback
          <span className="tab-badge">History</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'submit' && (
          <div className="submit-tab">
            <FeedbackForm 
              onSuccess={handleFormSuccess}
              onError={handleFormError}
            />
            
            {/* Tips Section */}
            <div className="tips-section">
              <h3 className="tips-title">
                <span className="tips-icon">💡</span>
                Tips for Better Analysis
              </h3>
              <div className="tips-grid">
                <div className="tip-card">
                  <div className="tip-icon">📝</div>
                  <div className="tip-content">
                    <h4>Be Specific</h4>
                    <p>Include specific details about your experience</p>
                  </div>
                </div>
                <div className="tip-card">
                  <div className="tip-icon">🎯</div>
                  <div className="tip-content">
                    <h4>Focus on Impact</h4>
                    <p>Describe how the issue affects your experience</p>
                  </div>
                </div>
                <div className="tip-card">
                  <div className="tip-icon">⚡</div>
                  <div className="tip-content">
                    <h4>Mark Urgency</h4>
                    <p>Use words like "urgent" or "critical" for time-sensitive issues</p>
                  </div>
                </div>
                <div className="tip-card">
                  <div className="tip-icon">🔧</div>
                  <div className="tip-content">
                    <h4>Suggest Solutions</h4>
                    <p>Include actionable suggestions when possible</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="list-tab">
            <FeedbackList 
              showFilters={true}
              itemsPerPage={12}
            />
          </div>
        )}
      </div>

      <style jsx>{`
        .feedback-analyzer-page {
          padding: 1.5rem;
          max-width: 1400px;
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
          margin-bottom: 1.5rem;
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

        /* Success Message */
        .success-message {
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

        /* Tabs */
        .tabs-container {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .tab-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: none;
          border: none;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
          position: relative;
        }

        .tab-btn:hover {
          color: var(--primary-500);
        }

        .tab-btn.active {
          color: var(--primary-600);
        }

        .tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--primary-500);
        }

        .tab-icon {
          font-size: 1rem;
        }

        .tab-badge {
          font-size: 0.65rem;
          padding: 0.125rem 0.375rem;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          color: var(--text-tertiary);
        }

        /* Tips Section */
        .tips-section {
          margin-top: 2rem;
          padding: 1.5rem;
          background: linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary));
          border-radius: var(--radius-lg);
        }

        .tips-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .tips-icon {
          font-size: 1.25rem;
        }

        .tips-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .tip-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: var(--card-bg);
          border-radius: var(--radius-md);
          transition: transform var(--transition-fast);
        }

        .tip-card:hover {
          transform: translateY(-2px);
        }

        .tip-icon {
          font-size: 1.5rem;
        }

        .tip-content h4 {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .tip-content p {
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .tips-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .feedback-analyzer-page {
            padding: 1rem;
          }

          .tabs-container {
            flex-direction: column;
            border-bottom: none;
            gap: 0.25rem;
          }

          .tab-btn {
            justify-content: center;
            background: var(--bg-tertiary);
            border-radius: var(--radius-md);
          }

          .tab-btn.active::after {
            display: none;
          }

          .tab-btn.active {
            background: var(--primary-500);
            color: white;
          }

          .tips-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default FeedbackAnalyzer;