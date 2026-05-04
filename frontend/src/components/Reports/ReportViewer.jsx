import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const ReportViewer = ({ reportId, onClose }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`http://localhost:8000/api/reports/${reportId}`);
      if (response.data.success) {
        setReport(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching report:', err);
      setError('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getSentimentColor = (sentiment) => {
    const colors = {
      positive: '#10b981',
      negative: '#ef4444',
      neutral: '#6b7280',
      mixed: '#f59e0b'
    };
    return colors[sentiment] || '#6366f1';
  };

  if (loading) {
    return (
      <div className="report-viewer">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="report-viewer">
        <div className="error-container">
          <span className="error-icon">⚠️</span>
          <p>{error || 'Report not found'}</p>
          <button onClick={onClose} className="close-btn">Close</button>
        </div>
      </div>
    );
  }

  const reportData = report.report_data;
  const hasChartData = reportData?.sentiment_stats?.distribution;

  // Prepare chart data
  const sentimentChartData = hasChartData ? Object.entries(reportData.sentiment_stats.distribution).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: value,
    color: getSentimentColor(key)
  })) : [];

  return (
    <div className="report-viewer">
      {/* Report Header */}
      <div className="report-header">
        <div className="header-content">
          <div className="report-icon">📊</div>
          <div className="report-info">
            <h2 className="report-title">{report.title}</h2>
            {report.description && (
              <p className="report-description">{report.description}</p>
            )}
            <div className="report-meta">
              <span className="meta-item">
                <span className="meta-icon">📅</span>
                Generated: {formatDate(report.created_at)}
              </span>
              {report.date_range_start && report.date_range_end && (
                <span className="meta-item">
                  <span className="meta-icon">📆</span>
                  Period: {formatDate(report.date_range_start)} - {formatDate(report.date_range_end)}
                </span>
              )}
              <span className="meta-item">
                <span className="meta-icon">📝</span>
                Type: {report.report_type.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>
        </div>
        <button className="close-report" onClick={onClose}>✕</button>
      </div>

      {/* Tabs */}
      <div className="report-tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'charts' ? 'active' : ''}`}
          onClick={() => setActiveTab('charts')}
        >
          Charts & Analytics
        </button>
        <button
          className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          Insights & Actions
        </button>
      </div>

      {/* Tab Content */}
      <div className="report-content">
        {activeTab === 'overview' && (
          <div className="tab-content overview-tab">
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{report.total_feedbacks}</div>
                <div className="stat-label">Total Feedback</div>
              </div>
              <div className="stat-card positive">
                <div className="stat-value">{report.positive_count}</div>
                <div className="stat-label">Positive</div>
              </div>
              <div className="stat-card negative">
                <div className="stat-value">{report.negative_count}</div>
                <div className="stat-label">Negative</div>
              </div>
              <div className="stat-card neutral">
                <div className="stat-value">{report.neutral_count}</div>
                <div className="stat-label">Neutral</div>
              </div>
              <div className="stat-card mixed">
                <div className="stat-value">{report.mixed_count}</div>
                <div className="stat-label">Mixed</div>
              </div>
            </div>

            {/* Key Findings */}
            {reportData?.key_findings && reportData.key_findings.length > 0 && (
              <div className="findings-section">
                <h3 className="section-title">🔍 Key Findings</h3>
                <ul className="findings-list">
                  {reportData.key_findings.map((finding, idx) => (
                    <li key={idx}>{finding}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommendations */}
            {reportData?.recommendations && reportData.recommendations.length > 0 && (
              <div className="recommendations-section">
                <h3 className="section-title">💡 Recommendations</h3>
                <ul className="recommendations-list">
                  {reportData.recommendations.map((rec, idx) => (
                    <li key={idx}>
                      <span className="rec-icon">✓</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="tab-content charts-tab">
            {/* Sentiment Distribution Chart */}
            {sentimentChartData.length > 0 && (
              <div className="chart-card">
                <h3 className="chart-title">Sentiment Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={sentimentChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {sentimentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Priority Distribution */}
            {reportData?.priority_summary && (
              <div className="chart-card">
                <h3 className="chart-title">Priority Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={Object.entries(reportData.priority_summary).map(([key, value]) => ({
                    priority: key,
                    count: value.count,
                    action: value.action
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="priority" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Daily Trend */}
            {reportData?.daily_trend && reportData.daily_trend.length > 0 && (
              <div className="chart-card">
                <h3 className="chart-title">Daily Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={reportData.daily_trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="positive" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="negative" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="neutral" stackId="1" stroke="#6b7280" fill="#6b7280" fillOpacity={0.3} />
                    <Legend />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="tab-content insights-tab">
            {/* Actionable Insights */}
            {reportData?.top_insights && reportData.top_insights.length > 0 && (
              <div className="insights-section">
                <h3 className="section-title">📋 Actionable Insights</h3>
                <div className="insights-grid">
                  {reportData.top_insights.map((insight, idx) => (
                    <div key={idx} className="insight-card">
                      <div className="insight-number">{idx + 1}</div>
                      <p className="insight-text">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Urgent Actions */}
            {reportData?.urgent_actions && reportData.urgent_actions.length > 0 && (
              <div className="urgent-section">
                <h3 className="section-title">🚨 Urgent Actions Required</h3>
                <div className="urgent-list">
                  {reportData.urgent_actions.map((action, idx) => (
                    <div key={idx} className="urgent-item">
                      <div className="urgent-header">
                        <span className="urgent-priority">{action.priority}</span>
                        <span className="urgent-id">ID: {action.feedback_id}</span>
                      </div>
                      <p className="urgent-summary">{action.summary}</p>
                      <div className="urgent-action">
                        <span className="action-label">Suggested Action:</span>
                        <span className="action-text">{action.suggested_action}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Common Key Phrases */}
            {reportData?.common_key_phrases && reportData.common_key_phrases.length > 0 && (
              <div className="phrases-section">
                <h3 className="section-title">🏷️ Common Key Phrases</h3>
                <div className="phrases-cloud">
                  {reportData.common_key_phrases.map((phrase, idx) => (
                    <span
                      key={idx}
                      className="phrase-tag"
                      style={{
                        fontSize: `${Math.min(1 + phrase.count / 5, 2)}rem`,
                        opacity: 0.5 + phrase.count / 20
                      }}
                    >
                      {phrase.phrase}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .report-viewer {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-xl);
          max-width: 1200px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideUp 0.3s ease-out;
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

        /* Header */
        .report-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 1.5rem;
          background: linear-gradient(135deg, var(--primary-50), var(--secondary-50));
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .header-content {
          display: flex;
          gap: 1rem;
          flex: 1;
        }

        .report-icon {
          font-size: 2.5rem;
        }

        .report-info {
          flex: 1;
        }

        .report-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .report-description {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
        }

        .report-meta {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .close-report {
          background: none;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          color: var(--text-tertiary);
          transition: color var(--transition-fast);
        }

        .close-report:hover {
          color: var(--error);
        }

        /* Tabs */
        .report-tabs {
          display: flex;
          gap: 0.5rem;
          padding: 0 1.5rem;
          border-bottom: 1px solid var(--border-color);
          background: var(--card-bg);
        }

        .tab {
          padding: 0.75rem 1rem;
          background: none;
          border: none;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
          position: relative;
        }

        .tab:hover {
          color: var(--primary-500);
        }

        .tab.active {
          color: var(--primary-600);
        }

        .tab.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--primary-500);
        }

        /* Content */
        .report-content {
          padding: 1.5rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          text-align: center;
          padding: 1rem;
          background: var(--bg-tertiary);
          border-radius: var(--radius-lg);
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .stat-card.positive .stat-value { color: #10b981; }
        .stat-card.negative .stat-value { color: #ef4444; }
        .stat-card.neutral .stat-value { color: #6b7280; }
        .stat-card.mixed .stat-value { color: #f59e0b; }

        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }

        .findings-list,
        .recommendations-list {
          list-style: none;
          padding: 0;
          margin: 0 0 1.5rem 0;
        }

        .findings-list li,
        .recommendations-list li {
          padding: 0.5rem 0;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .recommendations-list li {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .rec-icon {
          color: var(--success);
          font-weight: bold;
        }

        .chart-card {
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          padding: 1rem;
          margin-bottom: 1.5rem;
        }

        .chart-title {
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .insight-card {
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          padding: 1rem;
          display: flex;
          gap: 0.75rem;
        }

        .insight-number {
          width: 28px;
          height: 28px;
          background: var(--primary-500);
          color: white;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: bold;
          flex-shrink: 0;
        }

        .insight-text {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin: 0;
          line-height: 1.4;
        }

        .urgent-item {
          background: var(--error-light);
          border-radius: var(--radius-lg);
          padding: 1rem;
          margin-bottom: 1rem;
          border-left: 3px solid var(--error);
        }

        .urgent-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .urgent-priority {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.125rem 0.375rem;
          background: var(--error);
          color: white;
          border-radius: var(--radius-full);
        }

        .urgent-summary {
          font-size: 0.875rem;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .urgent-action {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .action-label {
          font-weight: 600;
          margin-right: 0.5rem;
        }

        .phrases-cloud {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding: 1rem;
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
        }

        .phrase-tag {
          background: var(--primary-50);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
          color: var(--primary-700);
          cursor: default;
          transition: transform 0.2s;
        }

        .phrase-tag:hover {
          transform: scale(1.05);
        }

        /* Loading & Error */
        .loading-container,
        .error-container {
          text-align: center;
          padding: 3rem;
        }

        .spinner-large {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border-color);
          border-top-color: var(--primary-500);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 1rem;
        }

        .error-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 1rem;
        }

        @media (max-width: 768px) {
          .report-header {
            flex-direction: column;
          }
          
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .insights-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default ReportViewer;