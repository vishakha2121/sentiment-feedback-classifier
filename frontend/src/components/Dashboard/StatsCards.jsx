import React from 'react';

const StatsCards = ({ stats, loading }) => {
  // Default stats if none provided
  const defaultStats = {
    total_feedbacks: 0,
    sentiment_stats: {
      positive: 0,
      negative: 0,
      neutral: 0,
      mixed: 0,
      positive_percentage: 0,
      negative_percentage: 0,
      neutral_percentage: 0,
      mixed_percentage: 0
    },
    priority_stats: {
      P0: 0,
      P1: 0,
      P2: 0,
      P3: 0
    },
    urgent_count: 0,
    unprocessed_count: 0,
    average_sentiment_score: 0,
    top_categories: []
  };

  const displayStats = stats || defaultStats;

  // Calculate derived metrics
  const totalFeedbacks = displayStats.total_feedbacks || 0;
  const urgentCount = displayStats.urgent_count || 0;
  const unprocessedCount = displayStats.unprocessed_count || 0;
  const avgSentiment = displayStats.average_sentiment_score || 0;
  
  // Sentiment distribution
  const positiveCount = displayStats.sentiment_stats?.positive || 0;
  const negativeCount = displayStats.sentiment_stats?.negative || 0;
  const neutralCount = displayStats.sentiment_stats?.neutral || 0;
  const mixedCount = displayStats.sentiment_stats?.mixed || 0;

  // Priority counts
  const p0Count = displayStats.priority_stats?.P0 || 0;
  const p1Count = displayStats.priority_stats?.P1 || 0;
  const p2Count = displayStats.priority_stats?.P2 || 0;
  const p3Count = displayStats.priority_stats?.P3 || 0;

  // Card data configuration
  const mainCards = [
    {
      id: 'total',
      title: 'Total Feedback',
      value: totalFeedbacks,
      icon: '💬',
      iconBg: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      trend: '+12%',
      trendUp: true,
      description: 'Total feedback received'
    },
    {
      id: 'urgent',
      title: 'Urgent Issues',
      value: urgentCount,
      icon: '⚠️',
      iconBg: 'linear-gradient(135deg, #ef4444, #f97316)',
      trend: urgentCount > 0 ? `+${urgentCount}` : '0',
      trendUp: urgentCount > 5,
      description: 'P0 + P1 priority items'
    },
    {
      id: 'unprocessed',
      title: 'Pending Analysis',
      value: unprocessedCount,
      icon: '⏳',
      iconBg: 'linear-gradient(135deg, #f59e0b, #ef4444)',
      trend: unprocessedCount > 0 ? 'Needs attention' : 'All processed',
      trendUp: unprocessedCount > 0,
      description: 'Awaiting sentiment analysis'
    },
    {
      id: 'sentiment',
      title: 'Avg Sentiment Score',
      value: (avgSentiment * 100).toFixed(0),
      unit: '%',
      icon: '🎯',
      iconBg: 'linear-gradient(135deg, #10b981, #059669)',
      trend: avgSentiment > 0.6 ? 'Positive' : avgSentiment > 0.4 ? 'Neutral' : 'Negative',
      trendUp: avgSentiment > 0.5,
      description: 'Average customer satisfaction'
    }
  ];

  const priorityCards = [
    { priority: 'P0', label: 'Critical', count: p0Count, color: '#ef4444', bg: '#fee2e2' },
    { priority: 'P1', label: 'High', count: p1Count, color: '#f97316', bg: '#ffedd5' },
    { priority: 'P2', label: 'Medium', count: p2Count, color: '#f59e0b', bg: '#fef3c7' },
    { priority: 'P3', label: 'Low', count: p3Count, color: '#10b981', bg: '#d1fae5' }
  ];

  const sentimentCards = [
    { sentiment: 'positive', label: 'Positive', count: positiveCount, color: '#10b981', bg: '#d1fae5', icon: '😊' },
    { sentiment: 'negative', label: 'Negative', count: negativeCount, color: '#ef4444', bg: '#fee2e2', icon: '😞' },
    { sentiment: 'neutral', label: 'Neutral', count: neutralCount, color: '#6b7280', bg: '#f3f4f6', icon: '😐' },
    { sentiment: 'mixed', label: 'Mixed', count: mixedCount, color: '#f59e0b', bg: '#fef3c7', icon: '🤔' }
  ];

  if (loading) {
    return (
      <div className="stats-cards">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card skeleton">
            <div className="skeleton-icon"></div>
            <div className="skeleton-content">
              <div className="skeleton-title"></div>
              <div className="skeleton-value"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="stats-cards">
      {/* Main Stats Cards */}
      <div className="main-stats-grid">
        {mainCards.map((card) => (
          <div key={card.id} className="stat-card main-stat-card">
            <div className="stat-card-inner">
              <div className="stat-icon" style={{ background: card.iconBg }}>
                <span className="icon-emoji">{card.icon}</span>
              </div>
              <div className="stat-info">
                <div className="stat-title">{card.title}</div>
                <div className="stat-value">
                  {card.value}
                  {card.unit && <span className="stat-unit">{card.unit}</span>}
                </div>
                {card.trend && (
                  <div className={`stat-trend ${card.trendUp ? 'trend-up' : 'trend-down'}`}>
                    <span className="trend-icon">{card.trendUp ? '↑' : '↓'}</span>
                    <span className="trend-text">{card.trend}</span>
                  </div>
                )}
                <div className="stat-description">{card.description}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Priority Distribution Cards */}
      <div className="section-header">
        <h3 className="section-title">Priority Distribution</h3>
        <p className="section-subtitle">Urgent issues require immediate attention</p>
      </div>
      <div className="priority-stats-grid">
        {priorityCards.map((card) => (
          <div key={card.priority} className="stat-card priority-card">
            <div className="priority-card-header">
              <span className="priority-badge" style={{ background: card.bg, color: card.color }}>
                {card.priority}
              </span>
              <span className="priority-label">{card.label}</span>
            </div>
            <div className="priority-count">{card.count}</div>
            <div className="priority-progress">
              <div 
                className="priority-progress-bar" 
                style={{ 
                  width: `${totalFeedbacks > 0 ? (card.count / totalFeedbacks * 100) : 0}%`,
                  background: card.color 
                }}
              ></div>
            </div>
            <div className="priority-percentage">
              {totalFeedbacks > 0 ? ((card.count / totalFeedbacks) * 100).toFixed(1) : 0}% of total
            </div>
          </div>
        ))}
      </div>

      {/* Sentiment Distribution Cards */}
      <div className="section-header">
        <h3 className="section-title">Sentiment Breakdown</h3>
        <p className="section-subtitle">Customer sentiment analysis</p>
      </div>
      <div className="sentiment-stats-grid">
        {sentimentCards.map((card) => (
          <div key={card.sentiment} className="stat-card sentiment-card">
            <div className="sentiment-card-icon">{card.icon}</div>
            <div className="sentiment-card-content">
              <div className="sentiment-label" style={{ color: card.color }}>{card.label}</div>
              <div className="sentiment-count">{card.count}</div>
              <div className="sentiment-percentage">
                {totalFeedbacks > 0 ? ((card.count / totalFeedbacks) * 100).toFixed(1) : 0}%
              </div>
              <div className="sentiment-progress">
                <div 
                  className="sentiment-progress-bar" 
                  style={{ 
                    width: `${totalFeedbacks > 0 ? (card.count / totalFeedbacks * 100) : 0}%`,
                    background: card.color 
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Key Insights Section */}
      {displayStats.top_categories && displayStats.top_categories.length > 0 && (
        <div className="insights-section">
          <div className="section-header">
            <h3 className="section-title">Key Insights</h3>
            <p className="section-subtitle">Top categories and patterns</p>
          </div>
          <div className="insights-grid">
            <div className="insight-card">
              <div className="insight-icon">📊</div>
              <div className="insight-content">
                <div className="insight-title">Top Categories</div>
                <div className="category-list">
                  {displayStats.top_categories.slice(0, 5).map((cat, idx) => (
                    <div key={idx} className="category-item">
                      <span className="category-name">{cat.category || 'Other'}</span>
                      <span className="category-count">{cat.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="insight-card">
              <div className="insight-icon">🎯</div>
              <div className="insight-content">
                <div className="insight-title">Sentiment Health</div>
                <div className="health-score">
                  <div className="score-circle">
                    <svg viewBox="0 0 36 36" className="circular-chart">
                      <path 
                        className="circle-bg"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="3"
                      />
                      <path 
                        className="circle"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="3"
                        strokeDasharray={`${(avgSentiment * 100)}, 100`}
                      />
                      <text x="18" y="20.35" className="percentage">
                        {(avgSentiment * 100).toFixed(0)}%
                      </text>
                    </svg>
                  </div>
                  <div className="health-text">
                    {avgSentiment > 0.7 ? 'Excellent' : avgSentiment > 0.5 ? 'Good' : avgSentiment > 0.3 ? 'Needs Improvement' : 'Critical'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .stats-cards {
          width: 100%;
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Main Stats Grid */
        .main-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-md);
          transition: all var(--transition-fast);
          overflow: hidden;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl);
        }

        .main-stat-card {
          padding: 1.25rem;
        }

        .stat-card-inner {
          display: flex;
          gap: 1rem;
        }

        .stat-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .icon-emoji {
          font-size: 28px;
        }

        .stat-info {
          flex: 1;
        }

        .stat-title {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-tertiary);
          margin-bottom: 0.25rem;
        }

        .stat-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
          margin-bottom: 0.25rem;
        }

        .stat-unit {
          font-size: 0.875rem;
          font-weight: 400;
          color: var(--text-tertiary);
          margin-left: 0.25rem;
        }

        .stat-trend {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.125rem 0.5rem;
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .trend-up {
          background: var(--success-light);
          color: var(--success-dark);
        }

        .trend-down {
          background: var(--error-light);
          color: var(--error-dark);
        }

        .trend-icon {
          font-weight: 700;
        }

        .stat-description {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        /* Section Headers */
        .section-header {
          margin-bottom: 1.25rem;
          margin-top: 1.75rem;
        }

        .section-header:first-of-type {
          margin-top: 0;
        }

        .section-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .section-subtitle {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        /* Priority Stats Grid */
        .priority-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .priority-card {
          padding: 1rem;
          text-align: center;
        }

        .priority-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .priority-badge {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.25rem 0.5rem;
          border-radius: var(--radius-full);
        }

        .priority-label {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .priority-count {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .priority-progress {
          height: 4px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          overflow: hidden;
          margin-bottom: 0.5rem;
        }

        .priority-progress-bar {
          height: 100%;
          transition: width var(--transition-fast);
        }

        .priority-percentage {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        /* Sentiment Stats Grid */
        .sentiment-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .sentiment-card {
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .sentiment-card-icon {
          font-size: 2rem;
        }

        .sentiment-card-content {
          flex: 1;
        }

        .sentiment-label {
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.25rem;
        }

        .sentiment-count {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .sentiment-percentage {
          font-size: 0.7rem;
          color: var(--text-tertiary);
          margin-top: 0.25rem;
        }

        .sentiment-progress {
          height: 3px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          overflow: hidden;
          margin-top: 0.5rem;
        }

        .sentiment-progress-bar {
          height: 100%;
          transition: width var(--transition-fast);
        }

        /* Insights Section */
        .insights-section {
          margin-top: 1rem;
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }

        .insight-card {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          display: flex;
          gap: 1rem;
          box-shadow: var(--shadow-sm);
          transition: all var(--transition-fast);
        }

        .insight-card:hover {
          box-shadow: var(--shadow-md);
        }

        .insight-icon {
          font-size: 2rem;
        }

        .insight-content {
          flex: 1;
        }

        .insight-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.75rem;
        }

        .category-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .category-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
        }

        .category-name {
          color: var(--text-secondary);
        }

        .category-count {
          font-weight: 600;
          color: var(--primary-600);
        }

        .health-score {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }

        .score-circle {
          width: 80px;
          height: 80px;
        }

        .circular-chart {
          width: 100%;
          height: 100%;
        }

        .circle-bg {
          stroke: var(--bg-tertiary);
        }

        .circle {
          stroke: var(--success);
          stroke-linecap: round;
          transition: stroke-dasharray var(--transition-normal);
        }

        .percentage {
          fill: var(--text-primary);
          font-size: 0.4rem;
          font-weight: 600;
          text-anchor: middle;
          dominant-baseline: middle;
        }

        .health-text {
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        /* Skeleton Loading */
        .skeleton {
          background: var(--card-bg);
        }

        .skeleton-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-xl);
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
        }

        .skeleton-content {
          flex: 1;
        }

        .skeleton-title {
          height: 12px;
          width: 60%;
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
          margin-bottom: 8px;
        }

        .skeleton-value {
          height: 28px;
          width: 40%;
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
        }

        @keyframes loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        /* Responsive Design */
        @media (max-width: 1200px) {
          .main-stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .priority-stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .sentiment-stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .main-stats-grid {
            grid-template-columns: 1fr;
          }
          
          .priority-stats-grid {
            grid-template-columns: 1fr;
          }
          
          .sentiment-stats-grid {
            grid-template-columns: 1fr;
          }
          
          .insights-grid {
            grid-template-columns: 1fr;
          }
          
          .stat-value {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
};

export default StatsCards;