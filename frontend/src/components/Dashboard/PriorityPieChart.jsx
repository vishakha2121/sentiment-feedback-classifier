import React, { useState } from 'react';
import { PieChart, Pie, Cell, Sector, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const PriorityPieChart = ({ data, title = 'Priority Distribution', loading = false }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  // Default data if none provided
  const defaultData = [
    { name: 'P0 - Critical', value: 5, color: '#ef4444', bg: '#fee2e2', description: 'Immediate action required' },
    { name: 'P1 - High', value: 12, color: '#f97316', bg: '#ffedd5', description: 'Address within 24 hours' },
    { name: 'P2 - Medium', value: 28, color: '#f59e0b', bg: '#fef3c7', description: 'Address within 1 week' },
    { name: 'P3 - Low', value: 55, color: '#10b981', bg: '#d1fae5', description: 'Address in next sprint' }
  ];

  const chartData = data && data.length > 0 ? data : defaultData;
  const total = chartData.reduce((sum, item) => sum + (item.value || 0), 0);

  // Priority level configurations
  const priorityConfig = {
    P0: { label: 'Critical', icon: '🚨', color: '#ef4444', bg: '#fee2e2', action: 'Immediate' },
    P1: { label: 'High', icon: '⚠️', color: '#f97316', bg: '#ffedd5', action: '24 hours' },
    P2: { label: 'Medium', icon: '📌', color: '#f59e0b', bg: '#fef3c7', action: '1 week' },
    P3: { label: 'Low', icon: '✅', color: '#10b981', bg: '#d1fae5', action: 'Next sprint' }
  };

  // Custom active shape for pie chart
  const renderActiveShape = (props) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
    
    return (
      <g>
        <text x={cx} y={cy - 10} dy={8} textAnchor="middle" fill="var(--text-primary)" fontSize={14} fontWeight="bold">
          {payload.name}
        </text>
        <text x={cx} y={cy + 10} dy={8} textAnchor="middle" fill="var(--text-secondary)" fontSize={12}>
          {value} ({`${(percent * 100).toFixed(1)}%`})
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 10}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 6}
          outerRadius={outerRadius + 10}
          fill={fill}
        />
      </g>
    );
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      const priority = dataPoint.name.split(' - ')[0];
      const config = priorityConfig[priority] || priorityConfig.P3;
      
      return (
        <div className="custom-priority-tooltip">
          <div className="tooltip-header" style={{ backgroundColor: dataPoint.bg || dataPoint.color + '20' }}>
            <span className="tooltip-icon">{config.icon}</span>
            <span className="tooltip-title" style={{ color: dataPoint.color }}>{dataPoint.name}</span>
          </div>
          <div className="tooltip-body">
            <div className="tooltip-row">
              <span className="tooltip-label">Count:</span>
              <span className="tooltip-value">{dataPoint.value}</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">Percentage:</span>
              <span className="tooltip-value">{((dataPoint.value / total) * 100).toFixed(1)}%</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">Response Time:</span>
              <span className="tooltip-value">{config.action}</span>
            </div>
            <div className="tooltip-row">
              <span className="tooltip-label">Description:</span>
              <span className="tooltip-value">{dataPoint.description || config.description || 'Action required'}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom legend
  const renderLegend = (props) => {
    const { payload } = props;
    return (
      <ul className="priority-legend">
        {payload.map((entry, index) => {
          const priority = entry.value.split(' - ')[0];
          const config = priorityConfig[priority] || priorityConfig.P3;
          const dataItem = chartData.find(d => d.name === entry.value);
          
          return (
            <li 
              key={`item-${index}`} 
              className={`legend-item ${activeIndex === index ? 'active' : ''}`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <span className="legend-color" style={{ backgroundColor: entry.color }}></span>
              <span className="legend-icon">{config.icon}</span>
              <span className="legend-label">{entry.value}</span>
              <span className="legend-value">{dataItem?.value || 0}</span>
              <span className="legend-percentage">
                {dataItem ? ((dataItem.value / total) * 100).toFixed(1) : 0}%
              </span>
            </li>
          );
        })}
      </ul>
    );
  };

  if (loading) {
    return (
      <div className="priority-chart-container">
        <div className="chart-header">
          <h3 className="chart-title">{title}</h3>
          <div className="skeleton-badge"></div>
        </div>
        <div className="chart-content skeleton">
          <div className="skeleton-pie"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="priority-chart-container">
      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
        <div className="summary-badge">
          <span className="badge-icon">⚠️</span>
          <span className="badge-text">
            Urgent: {chartData.filter(d => d.name.includes('P0') || d.name.includes('P1')).reduce((sum, d) => sum + d.value, 0)}
          </span>
        </div>
      </div>

      <div className="chart-content">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="var(--card-bg)" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={renderLegend} verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>

        {/* Priority Action Items */}
        <div className="priority-actions">
          <div className="actions-title">Recommended Actions</div>
          <div className="actions-list">
            {chartData.map((item, index) => {
              const priority = item.name.split(' - ')[0];
              const config = priorityConfig[priority] || priorityConfig.P3;
              
              return (
                <div key={index} className="action-item">
                  <div className="action-header">
                    <span className="action-icon" style={{ color: item.color }}>{config.icon}</span>
                    <span className="action-priority" style={{ color: item.color }}>{priority}</span>
                    <span className="action-count">{item.value} issues</span>
                  </div>
                  <div className="action-bar">
                    <div 
                      className="action-bar-fill" 
                      style={{ 
                        width: `${(item.value / total) * 100}%`,
                        backgroundColor: item.color 
                      }}
                    ></div>
                  </div>
                  <div className="action-description">
                    {priority === 'P0' && '🚨 Critical: Address immediately'}
                    {priority === 'P1' && '⚡ High Priority: Resolve within 24 hours'}
                    {priority === 'P2' && '📋 Medium Priority: Plan for this week'}
                    {priority === 'P3' && '✅ Low Priority: Backlog for next sprint'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Insights */}
        <div className="priority-insights">
          <div className="insights-header">
            <span className="insights-icon">💡</span>
            <span className="insights-title">Priority Insights</span>
          </div>
          <div className="insights-grid">
            <div className="insight">
              <span className="insight-value">
                {((chartData.find(d => d.name.includes('P0'))?.value || 0) / total * 100).toFixed(1)}%
              </span>
              <span className="insight-label">Critical Issues</span>
            </div>
            <div className="insight">
              <span className="insight-value">
                {((chartData.find(d => d.name.includes('P1'))?.value || 0) / total * 100).toFixed(1)}%
              </span>
              <span className="insight-label">High Priority</span>
            </div>
            <div className="insight">
              <span className="insight-value">
                {((chartData.find(d => d.name.includes('P2'))?.value || 0) / total * 100).toFixed(1)}%
              </span>
              <span className="insight-label">Medium Priority</span>
            </div>
            <div className="insight">
              <span className="insight-value">
                {((chartData.find(d => d.name.includes('P3'))?.value || 0) / total * 100).toFixed(1)}%
              </span>
              <span className="insight-label">Low Priority</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .priority-chart-container {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          box-shadow: var(--shadow-md);
          transition: all var(--transition-fast);
        }

        .priority-chart-container:hover {
          box-shadow: var(--shadow-lg);
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .chart-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .summary-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.35rem 0.75rem;
          background: var(--error-light);
          border-radius: var(--radius-full);
          color: var(--error-dark);
        }

        .badge-icon {
          font-size: 0.875rem;
        }

        .badge-text {
          font-size: 0.75rem;
          font-weight: 600;
        }

        .chart-content {
          min-height: 300px;
        }

        /* Custom Tooltip */
        :global(.custom-priority-tooltip) {
          background: var(--card-bg);
          border-radius: var(--radius-md);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
          min-width: 200px;
        }

        :global(.tooltip-header) {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        :global(.tooltip-icon) {
          font-size: 1rem;
        }

        :global(.tooltip-title) {
          font-weight: 600;
          font-size: 0.8rem;
        }

        :global(.tooltip-body) {
          padding: 0.5rem 0.75rem;
        }

        :global(.tooltip-row) {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 0.25rem;
          font-size: 0.7rem;
        }

        :global(.tooltip-label) {
          color: var(--text-tertiary);
        }

        :global(.tooltip-value) {
          font-weight: 500;
          color: var(--text-primary);
        }

        /* Priority Legend */
        :global(.priority-legend) {
          list-style: none;
          display: flex;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-top: 1rem;
        }

        :global(.legend-item) {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.25rem 0.5rem;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        :global(.legend-item.active) {
          background: var(--bg-tertiary);
          transform: scale(1.05);
        }

        :global(.legend-color) {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        :global(.legend-icon) {
          font-size: 0.75rem;
        }

        :global(.legend-label) {
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        :global(.legend-value) {
          font-weight: 600;
          font-size: 0.7rem;
          color: var(--text-primary);
        }

        :global(.legend-percentage) {
          font-size: 0.7rem;
          color: var(--primary-600);
        }

        /* Priority Actions */
        .priority-actions {
          margin-top: 1.5rem;
          padding: 1rem;
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .actions-title {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-tertiary);
          margin-bottom: 0.75rem;
        }

        .actions-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .action-item {
          width: 100%;
        }

        .action-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.25rem;
        }

        .action-icon {
          font-size: 0.875rem;
        }

        .action-priority {
          font-size: 0.7rem;
          font-weight: 700;
        }

        .action-count {
          font-size: 0.7rem;
          color: var(--text-tertiary);
          margin-left: auto;
        }

        .action-bar {
          height: 4px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          overflow: hidden;
          margin-bottom: 0.25rem;
        }

        .action-bar-fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width var(--transition-fast);
        }

        .action-description {
          font-size: 0.65rem;
          color: var(--text-tertiary);
        }

        /* Priority Insights */
        .priority-insights {
          margin-top: 1rem;
          padding: 1rem;
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .insights-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .insights-icon {
          font-size: 1rem;
        }

        .insights-title {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          text-align: center;
        }

        .insight {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .insight-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .insight-label {
          font-size: 0.65rem;
          color: var(--text-tertiary);
        }

        /* Skeleton Loading */
        .skeleton {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .skeleton-pie {
          width: 200px;
          height: 200px;
          border-radius: 50%;
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
        }

        .skeleton-badge {
          width: 80px;
          height: 28px;
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: var(--radius-full);
        }

        @keyframes loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        /* Responsive */
        @media (max-width: 768px) {
          .chart-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .insights-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
          }

          :global(.priority-legend) {
            flex-direction: column;
            align-items: flex-start;
          }

          :global(.legend-item) {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default PriorityPieChart;