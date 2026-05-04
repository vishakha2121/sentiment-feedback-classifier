import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReportGenerator from '../components/Reports/ReportGenerator';
import ReportViewer from '../components/Reports/ReportViewer';
import ExportButton from '../components/Reports/ExportButton';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorAlert from '../components/Common/ErrorAlert';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get('http://localhost:8000/api/reports/?limit=50');
      
      if (response.data.success) {
        setReports(response.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleReportGenerated = (newReport) => {
    setReports(prev => [newReport, ...prev]);
    setShowGenerator(false);
    setSuccessMessage('Report generated successfully!');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleReportError = (errorMsg) => {
    setError(errorMsg);
    setTimeout(() => setError(null), 5000);
  };

  const handleDeleteClick = (reportId) => {
    setShowDeleteConfirm(reportId);
  };

  const handleDeleteConfirm = async (reportId) => {
    try {
      await axios.delete(`http://localhost:8000/api/reports/${reportId}`);
      setReports(prev => prev.filter(r => r.id !== reportId));
      setSuccessMessage('Report deleted successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error deleting report:', err);
      setError('Failed to delete report');
    } finally {
      setShowDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const getReportTypeIcon = (type) => {
    const icons = {
      sentiment_summary: '📊',
      priority_report: '⚠️',
      detailed_analysis: '🔍'
    };
    return icons[type] || '📄';
  };

  const getReportTypeLabel = (type) => {
    const labels = {
      sentiment_summary: 'Sentiment Summary',
      priority_report: 'Priority Report',
      detailed_analysis: 'Detailed Analysis'
    };
    return labels[type] || type;
  };

  return (
    <div className="reports-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">
            <span className="title-icon">📈</span>
            Reports
          </h1>
          <p className="page-description">
            Generate, view, and export detailed analytics reports
          </p>
        </div>
        <button 
          className={`generate-report-btn ${showGenerator ? 'active' : ''}`}
          onClick={() => setShowGenerator(!showGenerator)}
        >
          <span className="btn-icon">✨</span>
          {showGenerator ? 'Cancel' : 'Generate Report'}
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="success-message">
          <span className="success-icon">✅</span>
          {successMessage}
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <ErrorAlert message={error} type="error" onClose={() => setError(null)} />
      )}

      {/* Report Generator */}
      {showGenerator && (
        <div className="generator-wrapper">
          <ReportGenerator 
            onReportGenerated={handleReportGenerated}
            onError={handleReportError}
          />
        </div>
      )}

      {/* Reports List */}
      <div className="reports-list">
        <div className="list-header">
          <h2 className="list-title">
            <span className="list-icon">📋</span>
            Generated Reports
          </h2>
          <span className="reports-count">{reports.length} reports</span>
        </div>

        {loading ? (
          <div className="loading-reports">
            <LoadingSpinner text="Loading reports..." />
          </div>
        ) : reports.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No Reports Yet</h3>
            <p>Generate your first report to see insights from customer feedback</p>
            <button 
              className="empty-generate-btn"
              onClick={() => setShowGenerator(true)}
            >
              Generate Report
            </button>
          </div>
        ) : (
          <div className="reports-grid">
            {reports.map(report => (
              <div key={report.id} className="report-card">
                <div className="report-card-header">
                  <div className="report-icon">{getReportTypeIcon(report.report_type)}</div>
                  <div className="report-info">
                    <h3 className="report-title">{report.title}</h3>
                    <span className="report-type">{getReportTypeLabel(report.report_type)}</span>
                  </div>
                  <div className="report-actions">
                    <button 
                      className="action-icon-btn view"
                      onClick={() => setSelectedReport(report)}
                      title="View Report"
                    >
                      👁️
                    </button>
                    <ExportButton 
                      reportId={report.id}
                      reportData={report}
                      buttonText=""
                      variant="outline"
                    />
                    <button 
                      className="action-icon-btn delete"
                      onClick={() => handleDeleteClick(report.id)}
                      title="Delete Report"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="report-card-body">
                  {report.description && (
                    <p className="report-description">{report.description}</p>
                  )}
                  <div className="report-stats">
                    <div className="stat">
                      <span className="stat-label">Total</span>
                      <span className="stat-value">{report.total_feedbacks || 0}</span>
                    </div>
                    <div className="stat positive">
                      <span className="stat-label">Positive</span>
                      <span className="stat-value">{report.positive_count || 0}</span>
                    </div>
                    <div className="stat negative">
                      <span className="stat-label">Negative</span>
                      <span className="stat-value">{report.negative_count || 0}</span>
                    </div>
                    <div className="stat neutral">
                      <span className="stat-label">Neutral</span>
                      <span className="stat-value">{report.neutral_count || 0}</span>
                    </div>
                  </div>
                </div>
                
                <div className="report-card-footer">
                  <span className="report-date">
                    <span className="date-icon">📅</span>
                    {formatDate(report.created_at)}
                  </span>
                  <button 
                    className="view-report-btn"
                    onClick={() => setSelectedReport(report)}
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={handleDeleteCancel}>
          <div className="delete-modal" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-header">
              <span className="delete-icon">⚠️</span>
              <h3>Delete Report</h3>
            </div>
            <div className="delete-modal-body">
              <p>Are you sure you want to delete this report?</p>
              <p className="delete-warning">This action cannot be undone.</p>
            </div>
            <div className="delete-modal-footer">
              <button className="cancel-btn" onClick={handleDeleteCancel}>
                Cancel
              </button>
              <button className="delete-btn" onClick={() => handleDeleteConfirm(showDeleteConfirm)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Viewer Modal */}
      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal-container" onClick={e => e.stopPropagation()}>
            <ReportViewer 
              reportId={selectedReport.id}
              onClose={() => setSelectedReport(null)}
            />
          </div>
        </div>
      )}

      <style jsx>{`
        .reports-page {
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

        /* Page Header */
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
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

        .generate-report-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.625rem 1.25rem;
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .generate-report-btn:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .generate-report-btn.active {
          background: var(--error);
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

        /* Generator Wrapper */
        .generator-wrapper {
          margin-bottom: 2rem;
          animation: slideDown 0.3s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Reports List */
        .reports-list {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          box-shadow: var(--shadow-sm);
        }

        .list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        .list-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .reports-count {
          font-size: 0.75rem;
          padding: 0.25rem 0.5rem;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          color: var(--text-secondary);
        }

        /* Reports Grid */
        .reports-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 1.25rem;
        }

        .report-card {
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          padding: 1rem;
          transition: all var(--transition-fast);
          border: 1px solid var(--border-color);
        }

        .report-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          border-color: var(--primary-200);
        }

        .report-card-header {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .report-icon {
          font-size: 2rem;
        }

        .report-info {
          flex: 1;
        }

        .report-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .report-type {
          font-size: 0.7rem;
          padding: 0.125rem 0.375rem;
          background: var(--primary-50);
          color: var(--primary-600);
          border-radius: var(--radius-full);
        }

        .report-actions {
          display: flex;
          gap: 0.25rem;
        }

        .action-icon-btn {
          background: none;
          border: none;
          font-size: 1rem;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: var(--radius-sm);
          transition: all var(--transition-fast);
        }

        .action-icon-btn.view:hover {
          background: var(--primary-50);
        }

        .action-icon-btn.delete:hover {
          background: var(--error-light);
        }

        .report-card-body {
          margin-bottom: 1rem;
        }

        .report-description {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
          line-height: 1.4;
        }

        .report-stats {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .stat {
          text-align: center;
          flex: 1;
        }

        .stat-label {
          display: block;
          font-size: 0.65rem;
          color: var(--text-tertiary);
          margin-bottom: 0.25rem;
        }

        .stat-value {
          display: block;
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .stat.positive .stat-value { color: #10b981; }
        .stat.negative .stat-value { color: #ef4444; }
        .stat.neutral .stat-value { color: #6b7280; }

        .report-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-color);
        }

        .report-date {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .view-report-btn {
          background: none;
          border: none;
          color: var(--primary-500);
          font-size: 0.75rem;
          cursor: pointer;
          transition: color var(--transition-fast);
        }

        .view-report-btn:hover {
          color: var(--primary-700);
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 3rem;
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
          margin-bottom: 1.5rem;
        }

        .empty-generate-btn {
          padding: 0.625rem 1.25rem;
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
        }

        .loading-reports {
          display: flex;
          justify-content: center;
          padding: 3rem;
        }

        /* Delete Modal */
        .delete-modal {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          width: 400px;
          max-width: 90vw;
          overflow: hidden;
          animation: slideIn 0.3s ease-out;
        }

        .delete-modal-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.25rem;
          background: var(--error-light);
          border-bottom: 1px solid var(--border-color);
        }

        .delete-icon {
          font-size: 1.5rem;
        }

        .delete-modal-header h3 {
          font-size: 1.125rem;
          color: var(--error-dark);
          margin: 0;
        }

        .delete-modal-body {
          padding: 1.25rem;
        }

        .delete-modal-body p {
          margin: 0 0 0.5rem 0;
          color: var(--text-secondary);
        }

        .delete-warning {
          font-size: 0.75rem;
          color: var(--error);
        }

        .delete-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: var(--bg-secondary);
          border-top: 1px solid var(--border-color);
        }

        .cancel-btn {
          padding: 0.5rem 1rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          cursor: pointer;
          color: var(--text-secondary);
        }

        .delete-btn {
          padding: 0.5rem 1rem;
          background: var(--error);
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
          color: white;
        }

        .delete-btn:hover {
          background: var(--error-dark);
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

        .modal-container {
          max-width: 95vw;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: var(--radius-lg);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .reports-page {
            padding: 1rem;
          }

          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .reports-grid {
            grid-template-columns: 1fr;
          }

          .modal-container {
            width: 95%;
          }

          .delete-modal {
            width: 90vw;
          }
        }
      `}</style>
    </div>
  );
};

export default Reports;