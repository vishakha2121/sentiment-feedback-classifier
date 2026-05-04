import React, { useState } from 'react';

const FeedbackFilters = ({ filters, onFilterChange, totalResults }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    sentiment: filters.sentiment || '',
    priority: filters.priority || '',
    category: filters.category || '',
    search: filters.search || ''
  });

  const sentimentOptions = [
    { value: '', label: 'All Sentiments', icon: '📊' },
    { value: 'positive', label: 'Positive', icon: '😊', color: '#10b981' },
    { value: 'negative', label: 'Negative', icon: '😞', color: '#ef4444' },
    { value: 'neutral', label: 'Neutral', icon: '😐', color: '#6b7280' },
    { value: 'mixed', label: 'Mixed', icon: '🤔', color: '#f59e0b' }
  ];

  const priorityOptions = [
    { value: '', label: 'All Priorities', icon: '📋' },
    { value: 'P0', label: 'P0 - Critical', icon: '🚨', color: '#ef4444' },
    { value: 'P1', label: 'P1 - High', icon: '⚠️', color: '#f97316' },
    { value: 'P2', label: 'P2 - Medium', icon: '📌', color: '#f59e0b' },
    { value: 'P3', label: 'P3 - Low', icon: '✅', color: '#10b981' }
  ];

  const categoryOptions = [
    { value: '', label: 'All Categories', icon: '📁' },
    { value: 'product', label: 'Product', icon: '📦' },
    { value: 'service', label: 'Service', icon: '🛎️' },
    { value: 'billing', label: 'Billing', icon: '💰' },
    { value: 'support', label: 'Support', icon: '🎧' },
    { value: 'bug', label: 'Bug', icon: '🐛' },
    { value: 'feature_request', label: 'Feature Request', icon: '💡' },
    { value: 'other', label: 'Other', icon: '📝' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalFilters(prev => ({ ...prev, search: value }));
    
    // Debounce search
    const timeoutId = setTimeout(() => {
      onFilterChange({ ...localFilters, search: value });
    }, 500);
    
    return () => clearTimeout(timeoutId);
  };

  const handleClearAll = () => {
    const emptyFilters = {
      sentiment: '',
      priority: '',
      category: '',
      search: ''
    };
    setLocalFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const hasActiveFilters = () => {
    return localFilters.sentiment || localFilters.priority || localFilters.category || localFilters.search;
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (localFilters.sentiment) count++;
    if (localFilters.priority) count++;
    if (localFilters.category) count++;
    if (localFilters.search) count++;
    return count;
  };

  return (
    <div className="feedback-filters">
      {/* Search Bar */}
      <div className="search-section">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search feedback by keyword..."
            value={localFilters.search}
            onChange={handleSearchChange}
            className="search-input"
          />
          {localFilters.search && (
            <button 
              className="clear-search"
              onClick={() => handleFilterChange('search', '')}
            >
              ✕
            </button>
          )}
        </div>
        
        <button 
          className={`expand-filters-btn ${isExpanded ? 'active' : ''}`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <span className="btn-icon">⚙️</span>
          Filters
          {hasActiveFilters() && (
            <span className="filter-badge">{getActiveFilterCount()}</span>
          )}
          <span className={`expand-icon ${isExpanded ? 'rotated' : ''}`}>▼</span>
        </button>
      </div>

      {/* Filter Options */}
      <div className={`filters-panel ${isExpanded ? 'expanded' : ''}`}>
        {/* Sentiment Filters */}
        <div className="filter-group">
          <label className="filter-label">
            <span className="label-icon">😊</span>
            Sentiment
          </label>
          <div className="filter-options">
            {sentimentOptions.map(option => (
              <button
                key={option.value}
                className={`filter-chip ${localFilters.sentiment === option.value ? 'active' : ''}`}
                onClick={() => handleFilterChange('sentiment', option.value)}
                style={{
                  borderColor: localFilters.sentiment === option.value ? option.color : undefined
                }}
              >
                <span className="chip-icon">{option.icon}</span>
                <span className="chip-label">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Priority Filters */}
        <div className="filter-group">
          <label className="filter-label">
            <span className="label-icon">⚠️</span>
            Priority
          </label>
          <div className="filter-options">
            {priorityOptions.map(option => (
              <button
                key={option.value}
                className={`filter-chip ${localFilters.priority === option.value ? 'active' : ''}`}
                onClick={() => handleFilterChange('priority', option.value)}
                style={{
                  borderColor: localFilters.priority === option.value ? option.color : undefined
                }}
              >
                <span className="chip-icon">{option.icon}</span>
                <span className="chip-label">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Filters */}
        <div className="filter-group">
          <label className="filter-label">
            <span className="label-icon">🏷️</span>
            Category
          </label>
          <div className="filter-options category-grid">
            {categoryOptions.map(option => (
              <button
                key={option.value}
                className={`filter-chip ${localFilters.category === option.value ? 'active' : ''}`}
                onClick={() => handleFilterChange('category', option.value)}
              >
                <span className="chip-icon">{option.icon}</span>
                <span className="chip-label">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filter Actions */}
        <div className="filter-actions">
          <div className="results-info">
            <span className="results-count">{totalResults || 0}</span>
            <span className="results-label">results found</span>
          </div>
          {hasActiveFilters() && (
            <button className="clear-all-btn" onClick={handleClearAll}>
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Active Filters Tags */}
      {hasActiveFilters() && (
        <div className="active-filters">
          <span className="active-label">Active Filters:</span>
          {localFilters.sentiment && (
            <span className="filter-tag">
              Sentiment: {sentimentOptions.find(o => o.value === localFilters.sentiment)?.label}
              <button onClick={() => handleFilterChange('sentiment', '')}>✕</button>
            </span>
          )}
          {localFilters.priority && (
            <span className="filter-tag">
              Priority: {priorityOptions.find(o => o.value === localFilters.priority)?.label}
              <button onClick={() => handleFilterChange('priority', '')}>✕</button>
            </span>
          )}
          {localFilters.category && (
            <span className="filter-tag">
              Category: {categoryOptions.find(o => o.value === localFilters.category)?.label}
              <button onClick={() => handleFilterChange('category', '')}>✕</button>
            </span>
          )}
          {localFilters.search && (
            <span className="filter-tag">
              Search: {localFilters.search}
              <button onClick={() => handleFilterChange('search', '')}>✕</button>
            </span>
          )}
        </div>
      )}

      <style jsx>{`
        .feedback-filters {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1rem;
          margin-bottom: 1.5rem;
          box-shadow: var(--shadow-sm);
        }

        /* Search Section */
        .search-section {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }

        .search-input-wrapper {
          flex: 1;
          position: relative;
        }

        .search-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          font-size: 1rem;
          color: var(--text-tertiary);
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding: 0.625rem 2.5rem 0.625rem 2.5rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
          transition: all var(--transition-fast);
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary-500);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .clear-search {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.875rem;
          color: var(--text-tertiary);
          padding: 0;
        }

        .expand-filters-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.625rem 1rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 0.875rem;
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          position: relative;
        }

        .expand-filters-btn:hover {
          background: var(--bg-secondary);
        }

        .filter-badge {
          background: var(--primary-500);
          color: white;
          font-size: 0.7rem;
          padding: 0.125rem 0.375rem;
          border-radius: var(--radius-full);
          min-width: 20px;
        }

        .expand-icon {
          font-size: 0.7rem;
          transition: transform var(--transition-fast);
        }

        .expand-icon.rotated {
          transform: rotate(180deg);
        }

        /* Filters Panel */
        .filters-panel {
          max-height: 0;
          overflow: hidden;
          transition: max-height var(--transition-normal);
        }

        .filters-panel.expanded {
          max-height: 500px;
          margin-top: 1rem;
        }

        .filter-group {
          margin-bottom: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .filter-group:last-child {
          border-bottom: none;
        }

        .filter-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-tertiary);
          margin-bottom: 0.75rem;
        }

        .label-icon {
          font-size: 0.875rem;
        }

        .filter-options {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .filter-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.75rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          color: var(--text-secondary);
        }

        .filter-chip:hover {
          background: var(--bg-secondary);
          border-color: var(--primary-300);
        }

        .filter-chip.active {
          background: var(--primary-50);
          border-color: var(--primary-500);
          color: var(--primary-700);
        }

        [data-theme="dark"] .filter-chip.active {
          background: var(--primary-900);
          color: var(--primary-200);
        }

        .chip-icon {
          font-size: 0.875rem;
        }

        .chip-label {
          font-weight: 500;
        }

        .category-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(120px, auto));
          gap: 0.5rem;
        }

        /* Filter Actions */
        .filter-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .results-info {
          display: flex;
          align-items: baseline;
          gap: 0.25rem;
        }

        .results-count {
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--primary-600);
        }

        .results-label {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .clear-all-btn {
          padding: 0.375rem 0.75rem;
          background: var(--error-light);
          border: none;
          border-radius: var(--radius-md);
          color: var(--error-dark);
          font-size: 0.75rem;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .clear-all-btn:hover {
          background: var(--error);
          color: white;
        }

        /* Active Filters */
        .active-filters {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 1rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-color);
        }

        .active-label {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .filter-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.25rem 0.5rem;
          background: var(--primary-50);
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          color: var(--primary-700);
        }

        .filter-tag button {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.7rem;
          padding: 0;
          color: var(--primary-500);
        }

        [data-theme="dark"] .filter-tag {
          background: var(--primary-900);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .search-section {
            flex-direction: column;
          }

          .expand-filters-btn {
            width: 100%;
            justify-content: center;
          }

          .category-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .filter-actions {
            flex-direction: column;
            gap: 0.75rem;
            align-items: stretch;
            text-align: center;
          }

          .active-filters {
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .filter-options {
            gap: 0.375rem;
          }

          .filter-chip {
            padding: 0.25rem 0.5rem;
            font-size: 0.7rem;
          }

          .category-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default FeedbackFilters;