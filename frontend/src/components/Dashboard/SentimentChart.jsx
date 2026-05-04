import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, RadialBarChart, RadialBar
} from 'recharts';

const SentimentChart = ({ data, type = 'bar', title = 'Sentiment Analysis', loading = false }) => {
  const [chartType, setChartType] = useState(type);
  const [hoveredData, setHoveredData] = useState(null);

  // Default data if none provided
  const defaultData = [
    { sentiment: 'Positive', count: 45, percentage: 45, color: '#10b981', icon: '😊' },
    { sentiment: 'Negative', count: 25, percentage: 25, color: '#ef4444', icon: '😞' },
    { sentiment: 'Neutral', count: 20, percentage: 20, color: '#6b7280', icon: '😐' },
    { sentiment: 'Mixed', count: 10, percentage: 10, color: '#f59e0b', icon: '🤔' }
  ];

  const chartData = data && data.length > 0 ? data : defaultData;
  const total = chartData.reduce((sum, item) => sum + (item.count || 0), 0);

  // Custom colors for different sentiments
  const sentimentColors = {
    positive: '#10b981',
    negative: '#ef4444',
    neutral: '#6b7280',
    mixed: '#f59e0b',
    Positive: '#10b981',
    Negative: '#ef4444',
    Neutral: '#6b7280',
    Mixed: '#f59e0b'
  };

  // Chart type options
  const chartTypes = [
    { id: 'bar', label: 'Bar Chart', icon: '📊' },
    { id: 'line', label: 'Line Chart', icon: '📈' },
    { id: 'pie', label: 'Pie Chart', icon: '🥧' },
    { id: 'area', label: 'Area Chart', icon: '📉' },
    { id: 'radial', label: 'Radial', icon: '⚡' }
  ];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="custom-tooltip">
          <div className="tooltip-header">
            <span className="tooltip-icon">{dataPoint.icon || '📊'}</span>
            <span className="tooltip-label">{dataPoint.sentiment}</span>
          </div>
          <div className="tooltip-content">
            <div className="tooltip-item">
              <span className="tooltip-key">Count:</span>
              <span className="tooltip-value">{dataPoint.count || 0}</span>
            </div>
            <div className="tooltip-item">
              <span className="tooltip-key">Percentage:</span>
              <span className="tooltip-value">{(dataPoint.percentage || ((dataPoint.count / total) * 100)).toFixed(1)}%</span>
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
      <ul className="custom-legend">
        {payload.map((entry, index) => (
          <li key={`item-${index}`} className="legend-item">
            <span className="legend-color" style={{ backgroundColor: entry.color }}></span>
            <span className="legend-label">{entry.value}</span>
            <span className="legend-value">
              {chartData.find(d => d.sentiment === entry.value)?.count || 0}
            </span>
          </li>
        ))}
      </ul>
    );
  };

  if (loading) {
    return (
      <div className="sentiment-chart-container">
        <div className="chart-header">
          <h3 className="chart-title">{title}</h3>
          <div className="chart-controls">
            <div className="skeleton-control"></div>
          </div>
        </div>
        <div className="chart-content skeleton-chart">
          <div className="skeleton-bar"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="sentiment-chart-container">
      <div className="chart-header">
        <div className="header-left">
          <h3 className="chart-title">{title}</h3>
          <div className="chart-stats">
            <span className="stat-badge">Total: {total}</span>
          </div>
        </div>
        <div className="chart-controls">
          <div className="chart-type-selector">
            {chartTypes.map((typeOption) => (
              <button
                key={typeOption.id}
                className={`chart-type-btn ${chartType === typeOption.id ? 'active' : ''}`}
                onClick={() => setChartType(typeOption.id)}
                title={typeOption.label}
              >
                <span className="btn-icon">{typeOption.icon}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="chart-content">
        <ResponsiveContainer width="100%" height={350}>
          {chartType === 'bar' && (
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="sentiment" tick={{ fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fill: 'var(--text-secondary)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend content={renderLegend} />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || sentimentColors[entry.sentiment?.toLowerCase()] || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          )}

          {chartType === 'line' && (
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="sentiment" tick={{ fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fill: 'var(--text-secondary)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend content={renderLegend} />
              <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 6 }} />
            </LineChart>
          )}

          {chartType === 'pie' && (
            <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="count"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || sentimentColors[entry.sentiment?.toLowerCase()] || '#6366f1'} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={renderLegend} />
            </PieChart>
          )}

          {chartType === 'area' && (
            <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="sentiment" tick={{ fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fill: 'var(--text-secondary)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend content={renderLegend} />
              <Area type="monotone" dataKey="count" stackId="1" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
            </AreaChart>
          )}

          {chartType === 'radial' && (
            <RadialBarChart 
              width={500} 
              height={300} 
              cx={250} 
              cy={150} 
              innerRadius={20} 
              outerRadius={140} 
              barSize={20} 
              data={chartData}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                minAngle={15}
                label={{ position: 'insideStart', fill: '#fff' }}
                background
                clockWise
                dataKey="count"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || sentimentColors[entry.sentiment?.toLowerCase()] || '#6366f1'} />
                ))}
              </RadialBar>
              <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" content={renderLegend} />
              <Tooltip content={<CustomTooltip />} />
            </RadialBarChart>
          )}
        </ResponsiveContainer>

        {/* Summary Stats */}
        <div className="chart-summary">
          <div className="summary-stats">
            {chartData.map((item) => (
              <div key={item.sentiment} className="summary-item">
                <div className="summary-dot" style={{ backgroundColor: item.color || sentimentColors[item.sentiment?.toLowerCase()] }}></div>
                <div className="summary-label">{item.sentiment}</div>
                <div className="summary-count">{item.count || 0}</div>
                <div className="summary-percentage">
                  {((item.count / total) * 100).toFixed(1)}%
                </div>
                <div className="summary-bar">
                  <div 
                    className="summary-bar-fill" 
                    style={{ 
                      width: `${(item.count / total) * 100}%`,
                      backgroundColor: item.color || sentimentColors[item.sentiment?.toLowerCase()]
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .sentiment-chart-container {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          box-shadow: var(--shadow-md);
          transition: all var(--transition-fast);
        }

        .sentiment-chart-container:hover {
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

        .header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .chart-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .chart-stats {
          display: flex;
          gap: 0.5rem;
        }

        .stat-badge {
          font-size: 0.7rem;
          padding: 0.25rem 0.5rem;
          background: var(--primary-50);
          color: var(--primary-600);
          border-radius: var(--radius-full);
        }

        .chart-controls {
          display: flex;
          gap: 0.5rem;
        }

        .chart-type-selector {
          display: flex;
          gap: 0.25rem;
          background: var(--bg-tertiary);
          padding: 0.25rem;
          border-radius: var(--radius-md);
        }

        .chart-type-btn {
          padding: 0.4rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          background: transparent;
          color: var(--text-secondary);
        }

        .chart-type-btn:hover {
          background: var(--bg-secondary);
          color: var(--text-primary);
        }

        .chart-type-btn.active {
          background: var(--primary-500);
          color: white;
        }

        .btn-icon {
          font-size: 1rem;
        }

        .chart-content {
          min-height: 350px;
        }

        /* Custom Tooltip Styles */
        :global(.custom-tooltip) {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 0.5rem 0.75rem;
          box-shadow: var(--shadow-lg);
        }

        :global(.tooltip-header) {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        :global(.tooltip-icon) {
          font-size: 1rem;
        }

        :global(.tooltip-label) {
          font-weight: 600;
          color: var(--text-primary);
        }

        :global(.tooltip-item) {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          font-size: 0.75rem;
        }

        :global(.tooltip-key) {
          color: var(--text-tertiary);
        }

        :global(.tooltip-value) {
          font-weight: 600;
          color: var(--text-primary);
        }

        /* Custom Legend Styles */
        :global(.custom-legend) {
          list-style: none;
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        :global(.legend-item) {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
        }

        :global(.legend-color) {
          width: 12px;
          height: 12px;
          border-radius: 2px;
        }

        :global(.legend-label) {
          color: var(--text-secondary);
        }

        :global(.legend-value) {
          font-weight: 600;
          color: var(--text-primary);
        }

        /* Summary Stats */
        .chart-summary {
          margin-top: 1.5rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .summary-stats {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .summary-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.8rem;
        }

        .summary-dot {
          width: 10px;
          height: 10px;
          border-radius: 3px;
        }

        .summary-label {
          min-width: 70px;
          color: var(--text-secondary);
        }

        .summary-count {
          min-width: 40px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .summary-percentage {
          min-width: 50px;
          color: var(--primary-600);
          font-weight: 500;
        }

        .summary-bar {
          flex: 1;
          height: 6px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          overflow: hidden;
        }

        .summary-bar-fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width var(--transition-fast);
        }

        /* Skeleton Loading */
        .skeleton-chart {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .skeleton-bar {
          width: 100%;
          height: 300px;
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: var(--radius-md);
        }

        .skeleton-control {
          width: 150px;
          height: 32px;
          background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--border-color) 50%, var(--bg-tertiary) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: var(--radius-md);
        }

        @keyframes loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @media (max-width: 768px) {
          .chart-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .summary-item {
            flex-wrap: wrap;
          }

          .summary-label {
            min-width: 60px;
          }

          .summary-bar {
            width: 100%;
            margin-top: 0.25rem;
          }
        }
      `}</style>
    </div>
  );
};

export default SentimentChart;