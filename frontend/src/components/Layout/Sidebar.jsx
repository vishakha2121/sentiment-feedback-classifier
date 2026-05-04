import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  // Navigation items with submenus
  const navigationItems = [
    {
      section: 'Main',
      items: [
        { path: '/', label: 'Dashboard', icon: '📊', description: 'View analytics and insights' },
        { path: '/analyzer', label: 'Analyze Feedback', icon: '🔍', description: 'Submit and analyze feedback' },
        { path: '/reports', label: 'Reports', icon: '📈', description: 'Generate and view reports' },
      ]
    },
    {
      section: 'Management',
      items: [
        { path: '/feedback', label: 'All Feedback', icon: '💬', description: 'View all feedback entries' },
        { path: '/priority', label: 'Priority Issues', icon: '⚠️', description: 'Urgent action items' },
        { path: '/insights', label: 'Insights', icon: '💡', description: 'Key insights and patterns' },
      ]
    },
    {
      section: 'Settings',
      items: [
        { path: '/settings', label: 'Settings', icon: '⚙️', description: 'Application settings' },
        { path: '/api', label: 'API Docs', icon: '📚', description: 'API documentation' },
        { path: '/help', label: 'Help & Support', icon: '❓', description: 'Get help' },
      ]
    }
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Stats data for sidebar footer
  const stats = {
    totalFeedback: 156,
    urgentIssues: 12,
    positiveRate: 68
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Toggle Button */}
      <button className="sidebar-toggle" onClick={toggleCollapse} title={isCollapsed ? 'Expand' : 'Collapse'}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d={isCollapsed ? "M15 18L9 12L15 6" : "M9 18L15 12L9 6"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Sidebar Content */}
      <div className="sidebar-content">
        {navigationItems.map((section, idx) => (
          <div key={idx} className="sidebar-section">
            {!isCollapsed && <div className="section-title">{section.section}</div>}
            <div className="section-items">
              {section.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
                  title={isCollapsed ? item.label : ''}
                >
                  <span className="item-icon">{item.icon}</span>
                  {!isCollapsed && (
                    <div className="item-content">
                      <span className="item-label">{item.label}</span>
                      <span className="item-description">{item.description}</span>
                    </div>
                  )}
                  {isActive(item.path) && !isCollapsed && (
                    <span className="active-indicator"></span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer Stats */}
      {!isCollapsed && (
        <div className="sidebar-footer">
          <div className="stats-card">
            <div className="stat-item">
              <span className="stat-label">Total Feedback</span>
              <span className="stat-value">{stats.totalFeedback}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Urgent Issues</span>
              <span className="stat-value urgent">{stats.urgentIssues}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Positive Rate</span>
              <span className="stat-value">{stats.positiveRate}%</span>
            </div>
          </div>
          <div className="sidebar-version">
            <span>Version 1.0.0</span>
          </div>
        </div>
      )}

      {/* Collapsed Footer */}
      {isCollapsed && (
        <div className="sidebar-footer-collapsed">
          <div className="collapsed-stats">
            <div className="collapsed-stat" title="Total Feedback">
              <span>📊</span>
              <span>{stats.totalFeedback}</span>
            </div>
            <div className="collapsed-stat" title="Urgent Issues">
              <span>⚠️</span>
              <span>{stats.urgentIssues}</span>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 65px;
          bottom: 0;
          width: 280px;
          background: var(--sidebar-bg);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          transition: width var(--transition-normal);
          z-index: 100;
          overflow-y: auto;
        }

        .sidebar.collapsed {
          width: 80px;
        }

        /* Custom Scrollbar */
        .sidebar::-webkit-scrollbar {
          width: 4px;
        }

        .sidebar::-webkit-scrollbar-track {
          background: transparent;
        }

        .sidebar::-webkit-scrollbar-thumb {
          background: var(--gray-400);
          border-radius: 4px;
        }

        /* Toggle Button */
        .sidebar-toggle {
          position: absolute;
          right: -12px;
          top: 20px;
          width: 24px;
          height: 24px;
          border-radius: var(--radius-full);
          background: var(--primary-500);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all var(--transition-fast);
          z-index: 101;
          box-shadow: var(--shadow-md);
        }

        .sidebar-toggle:hover {
          transform: scale(1.1);
          background: var(--primary-600);
        }

        /* Sidebar Content */
        .sidebar-content {
          flex: 1;
          padding: 1.5rem 0.75rem;
        }

        .sidebar-section {
          margin-bottom: 1.5rem;
        }

        .section-title {
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-tertiary);
          padding: 0 0.75rem;
          margin-bottom: 0.75rem;
        }

        .section-items {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.625rem 0.75rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          text-decoration: none;
          transition: all var(--transition-fast);
          position: relative;
        }

        .sidebar-item:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .sidebar-item.active {
          background: linear-gradient(135deg, var(--primary-50), var(--secondary-50));
          color: var(--primary-600);
        }

        [data-theme="dark"] .sidebar-item.active {
          background: linear-gradient(135deg, var(--primary-900), var(--secondary-900));
          color: var(--primary-300);
        }

        .item-icon {
          font-size: 1.25rem;
          min-width: 24px;
        }

        .item-content {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .item-label {
          font-size: 0.875rem;
          font-weight: 500;
        }

        .item-description {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .active-indicator {
          width: 3px;
          height: 20px;
          background: var(--primary-500);
          border-radius: 3px;
        }

        /* Sidebar Footer */
        .sidebar-footer {
          padding: 1rem 0.75rem;
          border-top: 1px solid var(--border-color);
        }

        .stats-card {
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          padding: 0.75rem;
          margin-bottom: 1rem;
        }

        .stat-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.25rem 0;
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .stat-value {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .stat-value.urgent {
          color: var(--error);
        }

        .sidebar-version {
          text-align: center;
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        /* Collapsed Footer */
        .sidebar-footer-collapsed {
          padding: 1rem 0;
          border-top: 1px solid var(--border-color);
        }

        .collapsed-stats {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          align-items: center;
        }

        .collapsed-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
            transition: transform var(--transition-normal);
          }

          .sidebar.open {
            transform: translateX(0);
          }

          .sidebar.collapsed {
            width: 280px;
            transform: translateX(-100%);
          }

          .sidebar.collapsed.open {
            transform: translateX(0);
          }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;