import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FeedbackCard from './FeedbackCard';
import FeedbackFilters from './FeedbackFilters';

const FeedbackList = ({ 
  initialFilters = {}, 
  onFeedbackSelect,
  showFilters = true,
  itemsPerPage = 10 
}) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: itemsPerPage,
    total: 0,
    totalPages: 0
  });
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  useEffect(() => {
    fetchFeedbacks();
  }, [filters, pagination.page]);

  const fetchFeedbacks = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        page: pagination.page,
        page_size: pagination.pageSize,
        ...filters
      };
      
      // Remove undefined/null values
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });
      
      const response = await axios.get('http://localhost:8000/api/feedback/', { params });
      
      if (response.data) {
        setFeedbacks(response.data.items || []);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
          totalPages: response.data.total_pages
        }));
      }
    } catch (err) {
      console.error('Error fetching feedbacks:', err);
      setError('Failed to load feedbacks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFeedbackClick = (feedback) => {
    setSelectedFeedback(feedback);
    if (onFeedbackSelect) onFeedbackSelect(feedback);
  };

  const handleFeedbackDelete = async (feedbackId) => {
    try {
      await axios.delete(`http://localhost:8000/api/feedback/${feedbackId}`);
      fetchFeedbacks(); // Refresh list
    } catch (err) {
      console.error('Error deleting feedback:', err);
    }
  };

  const handleFeedbackUpdate = (updatedFeedback) => {
    setFeedbacks(prev => 
      prev.map(f => f.id === updatedFeedback.id ? updatedFeedback : f)
    );
    if (selectedFeedback?.id === updatedFeedback.id) {
      setSelectedFeedback(updatedFeedback);
    }
  };

  // Get statistics
  const getStats = () => {
    const total = feedbacks.length;
    const urgent = feedbacks.filter(f => f.priority === 'P0' || f.priority === 'P1').length;
    const positive = feedbacks.filter(f => f.sentiment === 'positive').length;
    const processed = feedbacks.filter(f => f.is_processed).length;
    
    return { total, urgent, positive, processed };
  };

  const stats = getStats();

  if (loading && feedbacks.length === 0) {
    return (
      <div className="feedback-list-container">
        <div className="loading-skeleton">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-header"></div>
              <div className="skeleton-content"></div>
              <div className="skeleton-footer"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-list-container">
      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-icon">📊</span>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Feedback</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">⚠️</span>
          <div className="stat-info">
            <span className="stat-value">{stats.urgent}</span>
            <span className="stat-label">Urgent Issues</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">😊</span>
          <div className="stat-info">
            <span className="stat-value">{stats.positive}</span>
            <span className="stat-label">Positive</span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">✅</span>
          <div className="stat-info">
            <span className="stat-value">{stats.processed}</span>
            <span className="stat-label">Processed</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <FeedbackFilters 
          filters={filters} 
          onFilterChange={handleFilterChange}
          totalResults={pagination.total}
        />
      )}

      {/* Error State */}
      {error && (
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
          <button onClick={fetchFeedbacks} className="retry-btn">Try Again</button>
        </div>
      )}

      {/* Feedback List */}
      {!error && (
        <>
          <div className="feedback-grid">
            {feedbacks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No Feedback Found</h3>
                <p>No feedback entries match your filters. Try adjusting your search criteria.</p>
              </div>
            ) : (
              feedbacks.map(feedback => (
                <FeedbackCard
                  key={feedback.id}
                  feedback={feedback}
                  onClick={() => handleFeedbackClick(feedback)}
                  onDelete={() => handleFeedbackDelete(feedback.id)}
                  onUpdate={handleFeedbackUpdate}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                ← Previous
              </button>
              
              <div className="page-info">
                Page {pagination.page} of {pagination.totalPages}
              </div>
              
              <button
                className="page-btn"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal for detailed view */}
      {selectedFeedback && (
        <div className="modal-overlay" onClick={() => setSelectedFeedback(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedFeedback(null)}>✕</button>
            <FeedbackCard 
              feedback={selectedFeedback} 
              expanded={true}
              onClose={() => setSelectedFeedback(null)}
              onUpdate={handleFeedbackUpdate}
            />
          </div>
        </div>
      )}

      <style jsx>{`
        .feedback-list-container {
          width: 100%;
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

        /* Stats Bar */
        .stats-bar {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .stat-item {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          box-shadow: var(--shadow-sm);
          transition: all var(--transition-fast);
        }

        .stat-item:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .stat-icon {
          font-size: 1.75rem;
        }

        .stat-info {
          display: flex;
          flex-direction: column;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
        }

        .stat-label {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        /* Feedback Grid */
        .feedback-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 1.25rem;
          margin-top: 1.5rem;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 3rem;
          background: var(--card-bg);
          border-radius: var(--radius-lg);
        }

        .empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }

        .empty-state h3 {
          font-size: 1.125rem;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        /* Error State */
        .error-state {
          text-align: center;
          padding: 2rem;
          background: var(--error-light);
          border-radius: var(--radius-lg);
          color: var(--error-dark);
        }

        .error-icon {
          font-size: 2rem;
          display: block;
          margin-bottom: 1rem;
        }

        .retry-btn {
          margin-top: 1rem;
          padding: 0.5rem 1rem;
          background: var(--error);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
        }

        /* Pagination */
        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1rem;
          margin-top: 2rem;
          padding: 1rem;
        }

        .page-btn {
          padding: 0.5rem 1rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .page-btn:hover:not(:disabled) {
          background: var(--primary-500);
          color: white;
          border-color: var(--primary-500);
        }

        .page-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .page-info {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        /* Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.2s ease-out;
        }

        .modal-content {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
          overflow-y: auto;
          background: transparent;
          border-radius: var(--radius-lg);
        }

        .modal-close {
          position: absolute;
          top: -40px;
          right: 0;
          background: var(--card-bg);
          border: none;
          width: 32px;
          height: 32px;
          border-radius: var(--radius-full);
          cursor: pointer;
          font-size: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-primary);
          transition: all var(--transition-fast);
        }

        .modal-close:hover {
          background: var(--error);
          color: white;
        }

        /* Skeleton Loading */
        .loading-skeleton {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 1.25rem;
        }

        .skeleton-card {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1rem;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .skeleton-header {
          height: 60px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
        }

        .skeleton-content {
          height: 80px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
        }

        .skeleton-footer {
          height: 30px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }

        /* Responsive */
        @media (max-width: 768px) {
          .stats-bar {
            grid-template-columns: repeat(2, 1fr);
          }

          .feedback-grid {
            grid-template-columns: 1fr;
          }

          .modal-content {
            width: 95vw;
            max-height: 85vh;
          }
        }

        @media (max-width: 480px) {
          .stats-bar {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default FeedbackList;