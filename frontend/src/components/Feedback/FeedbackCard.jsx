import React, { useState } from 'react';
import axios from 'axios';

const FeedbackCard = ({ feedback, onClick, onDelete, onUpdate, expanded = false, onClose }) => {
  const [isExpanded, setIsExpanded] = useState(expanded);
  const [isEditing, setIsEditing] = useState(false);
  const [editedFeedback, setEditedFeedback] = useState({ ...feedback });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isReprocessing, setIsReprocessing] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const getSentimentConfig = (sentiment) => {
    const configs = {
      positive: { icon: '😊', label: 'Positive', color: '#10b981', bg: '#d1fae5' },
      negative: { icon: '😞', label: 'Negative', color: '#ef4444', bg: '#fee2e2' },
      neutral: { icon: '😐', label: 'Neutral', color: '#6b7280', bg: '#f3f4f6' },
      mixed: { icon: '🤔', label: 'Mixed', color: '#f59e0b', bg: '#fef3c7' }
    };
    return configs[sentiment] || configs.neutral;
  };

  const getPriorityConfig = (priority) => {
    const configs = {
      P0: { label: 'Critical', color: '#ef4444', bg: '#fee2e2', icon: '🚨' },
      P1: { label: 'High', color: '#f97316', bg: '#ffedd5', icon: '⚠️' },
      P2: { label: 'Medium', color: '#f59e0b', bg: '#fef3c7', icon: '📌' },
      P3: { label: 'Low', color: '#10b981', bg: '#d1fae5', icon: '✅' }
    };
    return configs[priority] || configs.P3;
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditedFeedback({ ...feedback });
  };

  const handleSave = async () => {
    try {
      const response = await axios.put(`http://localhost:8000/api/feedback/${feedback.id}`, editedFeedback);
      if (response.data.success) {
        setIsEditing(false);
        if (onUpdate) onUpdate(response.data.data);
      }
    } catch (err) {
      console.error('Error updating feedback:', err);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedFeedback({ ...feedback });
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:8000/api/feedback/${feedback.id}`);
      if (onDelete) onDelete(feedback.id);
      setShowDeleteConfirm(false);
    } catch (err) {
      console.error('Error deleting feedback:', err);
    }
  };

  const handleReprocess = async () => {
    setIsReprocessing(true);
    try {
      const response = await axios.post(`http://localhost:8000/api/feedback/${feedback.id}/reprocess`);
      if (response.data.success) {
        if (onUpdate) onUpdate(response.data.data);
      }
    } catch (err) {
      console.error('Error reprocessing feedback:', err);
    } finally {
      setIsReprocessing(false);
    }
  };

  const sentimentConfig = getSentimentConfig(feedback.sentiment);
  const priorityConfig = getPriorityConfig(feedback.priority);

  return (
    <div className={`feedback-card ${isExpanded ? 'expanded' : ''}`} onClick={() => !isEditing && onClick && onClick()}>
      {/* Card Header */}
      <div className="card-header">
        <div className="header-left">
          <div className="customer-info">
            <span className="customer-icon">👤</span>
            <span className="customer-name">{feedback.customer_name || 'Anonymous'}</span>
            {feedback.customer_email && (
              <span className="customer-email">{feedback.customer_email}</span>
            )}
          </div>
          <div className="feedback-meta">
            <span className="feedback-category">
              <span className="category-icon">🏷️</span>
              {feedback.category || 'Uncategorized'}
            </span>
            <span className="feedback-date">
              <span className="date-icon">🕒</span>
              {formatDate(feedback.created_at)}
            </span>
          </div>
        </div>
        <div className="header-right">
          <div className="sentiment-badge" style={{ background: sentimentConfig.bg, color: sentimentConfig.color }}>
            <span>{sentimentConfig.icon}</span>
            <span>{sentimentConfig.label}</span>
          </div>
          <div className="priority-badge" style={{ background: priorityConfig.bg, color: priorityConfig.color }}>
            <span>{priorityConfig.icon}</span>
            <span>{priorityConfig.label}</span>
          </div>
        </div>
      </div>

      {/* Feedback Content */}
      <div className="card-content">
        {isEditing ? (
          <textarea
            value={editedFeedback.feedback_text}
            onChange={(e) => setEditedFeedback({ ...editedFeedback, feedback_text: e.target.value })}
            className="edit-textarea"
            rows="4"
          />
        ) : (
          <p className="feedback-text">{feedback.feedback_text}</p>
        )}
      </div>

      {/* Expanded Details */}
      {isExpanded && !isEditing && (
        <div className="card-details">
          {/* Sentiment Score */}
          {feedback.sentiment_score && (
            <div className="detail-item">
              <span className="detail-label">Sentiment Score:</span>
              <div className="score-bar">
                <div 
                  className="score-fill"
                  style={{ 
                    width: `${feedback.sentiment_score * 100}%`,
                    background: sentimentConfig.color
                  }}
                />
                <span className="score-value">{(feedback.sentiment_score * 100).toFixed(0)}%</span>
              </div>
            </div>
          )}

          {/* Priority Reason */}
          {feedback.priority_reason && (
            <div className="detail-item">
              <span className="detail-label">Priority Reason:</span>
              <p className="detail-text">{feedback.priority_reason}</p>
            </div>
          )}

          {/* Key Phrases */}
          {feedback.key_phrases && feedback.key_phrases.length > 0 && (
            <div className="detail-item">
              <span className="detail-label">Key Phrases:</span>
              <div className="key-phrases">
                {feedback.key_phrases.map((phrase, idx) => (
                  <span key={idx} className="key-phrase">#{phrase}</span>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Insights */}
          {feedback.actionable_insights && feedback.actionable_insights.length > 0 && (
            <div className="detail-item">
              <span className="detail-label">Actionable Insights:</span>
              <ul className="insights-list">
                {feedback.actionable_insights.map((insight, idx) => (
                  <li key={idx}>✓ {insight}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Processing Info */}
          {feedback.processing_time_ms && (
            <div className="detail-item">
              <span className="detail-label">Processing Time:</span>
              <span className="detail-value">{feedback.processing_time_ms}ms</span>
            </div>
          )}
        </div>
      )}

      {/* Edit Mode Fields */}
      {isEditing && (
        <div className="edit-fields">
          <select
            value={editedFeedback.category || ''}
            onChange={(e) => setEditedFeedback({ ...editedFeedback, category: e.target.value })}
            className="edit-select"
          >
            <option value="">Select Category</option>
            <option value="product">Product</option>
            <option value="service">Service</option>
            <option value="billing">Billing</option>
            <option value="support">Support</option>
            <option value="bug">Bug</option>
            <option value="feature_request">Feature Request</option>
          </select>
        </div>
      )}

      {/* Card Footer */}
      <div className="card-footer">
        <div className="footer-left">
          {!feedback.is_processed && (
            <span className="processing-badge">
              <span className="spinner-small"></span>
              Processing...
            </span>
          )}
        </div>
        <div className="footer-right">
          {isEditing ? (
            <>
              <button className="action-btn save-btn" onClick={handleSave}>Save</button>
              <button className="action-btn cancel-btn" onClick={handleCancel}>Cancel</button>
            </>
          ) : (
            <>
              <button className="action-btn expand-btn" onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}>
                {isExpanded ? 'Show Less' : 'Show More'}
              </button>
              <button className="action-btn reprocess-btn" onClick={(e) => { e.stopPropagation(); handleReprocess(); }} disabled={isReprocessing}>
                {isReprocessing ? '...' : '🔄 Reprocess'}
              </button>
              <button className="action-btn edit-btn" onClick={(e) => { e.stopPropagation(); handleEdit(); }}>
                ✏️ Edit
              </button>
              <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(true); }}>
                🗑️ Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="delete-confirm" onClick={(e) => e.stopPropagation()}>
          <div className="confirm-content">
            <p>Are you sure you want to delete this feedback?</p>
            <div className="confirm-actions">
              <button className="confirm-btn cancel" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
              <button className="confirm-btn delete" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .feedback-card {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          box-shadow: var(--shadow-sm);
          transition: all var(--transition-fast);
          cursor: pointer;
          position: relative;
        }

        .feedback-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
        }

        .feedback-card.expanded {
          transform: none;
        }

        /* Card Header */
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .header-left {
          flex: 1;
        }

        .customer-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
          flex-wrap: wrap;
        }

        .customer-icon {
          font-size: 0.875rem;
        }

        .customer-name {
          font-weight: 600;
          color: var(--text-primary);
          font-size: 0.875rem;
        }

        .customer-email {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .feedback-meta {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .feedback-category,
        .feedback-date {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .header-right {
          display: flex;
          gap: 0.5rem;
        }

        .sentiment-badge,
        .priority-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.25rem 0.5rem;
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          font-weight: 500;
        }

        /* Card Content */
        .card-content {
          margin-bottom: 1rem;
        }

        .feedback-text {
          font-size: 0.875rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin: 0;
        }

        /* Card Details */
        .card-details {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .detail-item {
          margin-bottom: 0.75rem;
        }

        .detail-label {
          display: block;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-tertiary);
          margin-bottom: 0.25rem;
        }

        .detail-text {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin: 0;
        }

        .score-bar {
          position: relative;
          height: 24px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          overflow: hidden;
        }

        .score-fill {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          border-radius: var(--radius-full);
          transition: width 0.3s ease;
        }

        .score-value {
          position: relative;
          z-index: 1;
          display: block;
          text-align: center;
          line-height: 24px;
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .key-phrases {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .key-phrase {
          font-size: 0.7rem;
          padding: 0.125rem 0.5rem;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          color: var(--text-secondary);
        }

        .insights-list {
          margin: 0;
          padding-left: 1rem;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .insights-list li {
          margin-bottom: 0.25rem;
        }

        /* Edit Mode */
        .edit-textarea {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
          font-family: inherit;
          resize: vertical;
        }

        .edit-fields {
          margin-bottom: 1rem;
        }

        .edit-select {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
        }

        /* Card Footer */
        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-color);
        }

        .footer-right {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .action-btn {
          padding: 0.25rem 0.5rem;
          font-size: 0.7rem;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
          background: var(--bg-tertiary);
          border: none;
          color: var(--text-secondary);
        }

        .action-btn:hover {
          background: var(--primary-500);
          color: white;
        }

        .save-btn {
          background: var(--success);
          color: white;
        }

        .delete-btn:hover {
          background: var(--error);
          color: white;
        }

        .processing-badge {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.7rem;
          color: var(--warning);
        }

        .spinner-small {
          width: 12px;
          height: 12px;
          border: 2px solid var(--warning-light);
          border-top-color: var(--warning);
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Delete Confirmation */
        .delete-confirm {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }

        .confirm-content {
          background: var(--card-bg);
          padding: 1rem;
          border-radius: var(--radius-md);
          text-align: center;
          max-width: 80%;
        }

        .confirm-content p {
          margin-bottom: 1rem;
          font-size: 0.875rem;
        }

        .confirm-actions {
          display: flex;
          gap: 0.5rem;
          justify-content: center;
        }

        .confirm-btn {
          padding: 0.375rem 0.75rem;
          border-radius: var(--radius-md);
          border: none;
          cursor: pointer;
          font-size: 0.75rem;
        }

        .confirm-btn.cancel {
          background: var(--bg-tertiary);
          color: var(--text-secondary);
        }

        .confirm-btn.delete {
          background: var(--error);
          color: white;
        }
      `}</style>
    </div>
  );
};

export default FeedbackCard;