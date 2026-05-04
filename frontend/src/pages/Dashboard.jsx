import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StatsCards from '../components/Dashboard/StatsCards';
import SentimentChart from '../components/Dashboard/SentimentChart';
import PriorityPieChart from '../components/Dashboard/PriorityPieChart';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorAlert from '../components/Common/ErrorAlert';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState(30); // days

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`http://localhost:8000/api/analytics/dashboard?days=${timeRange}`);
      
      if (response.data.success) {
        setDashboardData(response.data.data);
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.response?.data?.detail || 'Failed to connect to server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleTimeRangeChange = (days) => {
    setTimeRange(days);
  };

  // Prepare data for charts
  const prepareSentimentData = () => {
    if (!dashboardData?.sentiment_stats) return [];
    
    const stats = dashboardData.sentiment_stats;
    return [
      { sentiment: 'Positive', count: stats.positive, percentage: stats.positive_percentage, color: '#10b981', icon: '😊' },
      { sentiment: 'Negative', count: stats.negative, percentage: stats.negative_percentage, color: '#ef4444', icon: '😞' },
      { sentiment: 'Neutral', count: stats.neutral, percentage: stats.neutral_percentage, color: '#6b7280', icon: '😐' },
      { sentiment: 'Mixed', count: stats.mixed, percentage: stats.mixed_percentage, color: '#f59e0b', icon: '🤔' }
    ];
  };

  const preparePriorityData = () => {
    if (!dashboardData?.priority_stats) return [];
    
    const stats = dashboardData.priority_stats;
    const total = dashboardData.total_feedbacks || 1;
    
    return [
      { name: 'P0 - Critical', value: stats.P0 || 0, color: '#ef4444', bg: '#fee2e2', description: 'Immediate action required' },
      { name: 'P1 - High', value: stats.P1 || 0, color: '#f97316', bg: '#ffedd5', description: 'Address within 24 hours' },
      { name: 'P2 - Medium', value: stats.P2 || 0, color: '#f59e0b', bg: '#fef3c7', description: 'Address within 1 week' },
      { name: 'P3 - Low', value: stats.P3 || 0, color: '#10b981', bg: '#d1fae5', description: 'Address in next sprint' }
    ];
  };

  const timeRangeOptions = [
    { days: 7, label: 'Last 7 Days' },
    { days: 30, label: 'Last 30 Days' },
    { days: 90, label: 'Last 90 Days' },
    { days: 365, label: 'Last Year' }
  ];

  if (loading && !dashboardData) {
    return <LoadingSpinner fullPage text="Loading dashboard..." />;
  }

  return (
    <div className="dashboard-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">
            <span className="title-icon">📊</span>
            Dashboard
          </h1>
          <p className="page-description">
            Real-time insights and analytics from customer feedback
          </p>
        </div>
        <div className="header-right">
          <div className="time-range-selector">
            {timeRangeOptions.map(option => (
              <button
                key={option.days}
                className={`time-btn ${timeRange === option.days ? 'active' : ''}`}
                onClick={() => handleTimeRangeChange(option.days)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <span className="refresh-icon">🔄</span>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <ErrorAlert 
          message={error} 
          type="error" 
          onClose={() => setError(null)}
        />
      )}

      {/* Stats Cards */}
      {dashboardData && (
        <StatsCards stats={dashboardData} loading={loading} />
      )}

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-card">
          <SentimentChart 
            data={prepareSentimentData()}
            title="Customer Sentiment Distribution"
            type="pie"
            loading={loading}
          />
        </div>
        <div className="chart-card">
          <PriorityPieChart 
            data={preparePriorityData()}
            title="Feedback Priority Distribution"
            loading={loading}
          />
        </div>
      </div>

      {/* Recent Activity Section */}
      {dashboardData && dashboardData.recent_feedbacks && dashboardData.recent_feedbacks.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-icon">🕒</span>
              Recent Activity
            </h2>
            <button className="view-all-btn">View All →</button>
          </div>
          <div className="recent-list">
            {dashboardData.recent_feedbacks.slice(0, 5).map((feedback, idx) => (
              <div key={idx} className="recent-item">
                <div className="recent-content">
                  <p className="recent-text">{feedback.feedback_text?.substring(0, 100)}...</p>
                  <div className="recent-meta">
                    <span className="recent-date">{new Date(feedback.created_at).toLocaleDateString()}</span>
                    <span className={`recent-sentiment ${feedback.sentiment}`}>
                      {feedback.sentiment}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="quick-actions">
        <div className="action-card" onClick={() => window.location.href = '/analyzer'}>
          <div className="action-icon">📝</div>
          <div className="action-info">
            <h3>Submit Feedback</h3>
            <p>Analyze new customer feedback</p>
          </div>
          <span className="action-arrow">→</span>
        </div>
        <div className="action-card" onClick={() => window.location.href = '/reports'}>
          <div className="action-icon">📈</div>
          <div className="action-info">
            <h3>Generate Reports</h3>
            <p>Create detailed analysis reports</p>
          </div>
          <span className="action-arrow">→</span>
        </div>
      </div>

      <style jsx>{`
        .dashboard-page {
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

        .header-right {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .time-range-selector {
          display: flex;
          gap: 0.25rem;
          background: var(--bg-tertiary);
          padding: 0.25rem;
          border-radius: var(--radius-md);
        }

        .time-btn {
          padding: 0.375rem 0.75rem;
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          color: var(--text-secondary);
        }

        .time-btn:hover {
          background: var(--bg-secondary);
        }

        .time-btn.active {
          background: var(--primary-500);
          color: white;
        }

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.75rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.75rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          color: var(--text-secondary);
        }

        .refresh-btn:hover:not(:disabled) {
          background: var(--primary-500);
          color: white;
          border-color: var(--primary-500);
        }

        .refresh-btn.refreshing .refresh-icon {
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Charts Section */
        .charts-section {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          margin: 1.5rem 0;
        }

        .chart-card {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1rem;
          box-shadow: var(--shadow-sm);
          transition: transform var(--transition-fast);
        }

        .chart-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        /* Recent Section */
        .recent-section {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          margin: 1.5rem 0;
          box-shadow: var(--shadow-sm);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .view-all-btn {
          background: none;
          border: none;
          color: var(--primary-500);
          font-size: 0.875rem;
          cursor: pointer;
        }

        .recent-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .recent-item {
          padding: 0.75rem;
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          transition: background var(--transition-fast);
        }

        .recent-item:hover {
          background: var(--bg-tertiary);
        }

        .recent-text {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-bottom: 0.5rem;
        }

        .recent-meta {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .recent-date {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .recent-sentiment {
          font-size: 0.7rem;
          padding: 0.125rem 0.5rem;
          border-radius: var(--radius-full);
          text-transform: capitalize;
        }

        .recent-sentiment.positive {
          background: #d1fae5;
          color: #10b981;
        }

        .recent-sentiment.negative {
          background: #fee2e2;
          color: #ef4444;
        }

        .recent-sentiment.neutral {
          background: #f3f4f6;
          color: #6b7280;
        }

        /* Quick Actions */
        .quick-actions {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .action-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem;
          background: linear-gradient(135deg, var(--primary-50), var(--secondary-50));
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .action-icon {
          font-size: 2rem;
        }

        .action-info {
          flex: 1;
        }

        .action-info h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .action-info p {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .action-arrow {
          font-size: 1.25rem;
          color: var(--primary-500);
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .charts-section {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .dashboard-page {
            padding: 1rem;
          }

          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .quick-actions {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;