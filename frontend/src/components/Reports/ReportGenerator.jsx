import React, { useState } from 'react';
import axios from 'axios';

const ReportGenerator = ({ onReportGenerated, onError }) => {
  const [reportType, setReportType] = useState('sentiment_summary');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [includeInsights, setIncludeInsights] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState('sentiment_summary');

  const reportTypes = [
    { id: 'sentiment_summary', name: 'Sentiment Summary', icon: '📊', description: 'Overview of customer sentiment trends and key insights', color: '#6366f1', bg: '#eef2ff' },
    { id: 'priority_report', name: 'Priority Report', icon: '⚠️', description: 'Prioritized list of customer feedback requiring action', color: '#f59e0b', bg: '#fef3c7' },
    { id: 'detailed_analysis', name: 'Detailed Analysis', icon: '🔍', description: 'Comprehensive analysis with deep insights and patterns', color: '#10b981', bg: '#d1fae5' }
  ];

  const datePresets = [
    { label: 'Last 7 Days', days: 7 },
    { label: 'Last 30 Days', days: 30 },
    { label: 'Last 90 Days', days: 90 },
    { label: 'Last Year', days: 365 }
  ];

  const handleDatePreset = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    setDateRange({
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    });
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const payload = { report_type: reportType, include_actionable_insights: includeInsights };
      if (dateRange.start && dateRange.end) {
        payload.date_range_start = new Date(dateRange.start).toISOString();
        payload.date_range_end = new Date(dateRange.end).toISOString();
      }
      console.log('Sending payload:', payload);
      const response = await axios.post('http://localhost:8000/api/reports/generate', payload);
      if (response.data.success && onReportGenerated) {
        onReportGenerated(response.data.data);
      }
    } catch (err) {
      console.error('Error generating report:', err);
      const errorMessage = err.response?.data?.detail || 'Failed to generate report';
      if (onError) onError(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const currentType = reportTypes.find(t => t.id === reportType) || reportTypes[0];

  return (
    <div className="report-generator">
      <style>{`
        .report-generator {
          background: var(--card-bg);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-md);
          overflow: hidden;
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .generator-header {
          padding: 1.5rem;
          background: linear-gradient(135deg, var(--primary-50), var(--secondary-50));
          border-bottom: 1px solid var(--border-color);
        }
        .generator-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .title-icon { font-size: 1.5rem; }
        .generator-description { font-size: 0.875rem; color: var(--text-secondary); }
        .generator-content { padding: 1.5rem; }
        .form-section { margin-bottom: 1.5rem; }
        .section-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.75rem;
        }
        .report-types-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }
        .report-type-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          border: 2px solid var(--border-color);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-fast);
          position: relative;
        }
        .report-type-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .card-icon { font-size: 2rem; }
        .card-content { flex: 1; }
        .card-title { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem; }
        .card-description { font-size: 0.7rem; color: var(--text-tertiary); }
        .card-check { font-size: 1.25rem; font-weight: bold; }
        .date-presets {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }
        .preset-btn {
          padding: 0.375rem 0.75rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.75rem;
          cursor: pointer;
          color: var(--text-secondary);
        }
        .preset-btn:hover {
          background: var(--primary-500);
          color: white;
          border-color: var(--primary-500);
        }
        .date-range-inputs {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .date-input-group { flex: 1; min-width: 150px; }
        .date-label {
          display: block;
          font-size: 0.7rem;
          color: var(--text-tertiary);
          margin-bottom: 0.25rem;
        }
        .date-input {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
        }
        .date-arrow { font-size: 1.25rem; color: var(--text-tertiary); }
        .options-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .checkbox-label {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          cursor: pointer;
        }
        .checkbox-input {
          margin-top: 0.125rem;
          width: 18px;
          height: 18px;
          cursor: pointer;
        }
        .checkbox-text {
          display: flex;
          flex-direction: column;
          font-size: 0.875rem;
          color: var(--text-primary);
        }
        .option-hint { font-size: 0.7rem; color: var(--text-tertiary); }
        .preview-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: var(--radius-lg);
          margin-bottom: 1.5rem;
        }
        .preview-icon { font-size: 2rem; }
        .preview-content { flex: 1; }
        .preview-title {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-tertiary);
          margin-bottom: 0.25rem;
        }
        .preview-description { font-size: 0.875rem; color: var(--text-secondary); }
        .generate-btn {
          width: 100%;
          padding: 0.875rem;
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        .generate-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
        .generate-btn.generating { opacity: 0.7; cursor: not-allowed; }
        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .report-types-grid { grid-template-columns: 1fr; }
          .date-range-inputs { flex-direction: column; }
          .date-arrow { transform: rotate(90deg); }
        }
      `}</style>

      <div className="generator-header">
        <h2 className="generator-title"><span className="title-icon">📄</span>Generate Report</h2>
        <p className="generator-description">Create custom reports based on sentiment analysis and priority classification</p>
      </div>

      <div className="generator-content">
        <div className="form-section">
          <label className="section-label">Report Type</label>
          <div className="report-types-grid">
            {reportTypes.map(type => (
              <div key={type.id} className={`report-type-card ${selectedType === type.id ? 'selected' : ''}`} onClick={() => { setSelectedType(type.id); setReportType(type.id); }} style={{ borderColor: selectedType === type.id ? type.color : 'var(--border-color)', background: selectedType === type.id ? type.bg : 'var(--card-bg)' }}>
                <div className="card-icon" style={{ color: type.color }}>{type.icon}</div>
                <div className="card-content">
                  <h3 className="card-title">{type.name}</h3>
                  <p className="card-description">{type.description}</p>
                </div>
                {selectedType === type.id && <div className="card-check" style={{ color: type.color }}>✓</div>}
              </div>
            ))}
          </div>
        </div>

        <div className="form-section">
          <label className="section-label">Date Range (Optional)</label>
          <div className="date-presets">
            {datePresets.map(preset => (<button key={preset.days} className="preset-btn" onClick={() => handleDatePreset(preset.days)}>{preset.label}</button>))}
          </div>
          <div className="date-range-inputs">
            <div className="date-input-group"><span className="date-label">Start Date</span><input type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} className="date-input" /></div>
            <div className="date-arrow">→</div>
            <div className="date-input-group"><span className="date-label">End Date</span><input type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} className="date-input" /></div>
          </div>
        </div>

        <div className="form-section">
          <label className="section-label">Options</label>
          <div className="options-group">
            <label className="checkbox-label">
              <input type="checkbox" checked={includeInsights} onChange={(e) => setIncludeInsights(e.target.checked)} className="checkbox-input" />
              <span className="checkbox-text">Include actionable insights<span className="option-hint">Adds specific action items to the report</span></span>
            </label>
          </div>
        </div>

        {reportType && (
          <div className="preview-info" style={{ background: currentType.bg }}>
            <div className="preview-icon" style={{ color: currentType.color }}>{currentType.icon}</div>
            <div className="preview-content">
              <div className="preview-title">Report Preview</div>
              <div className="preview-description">This report will include {currentType.name.toLowerCase()} data{dateRange.start && dateRange.end && ` from ${dateRange.start} to ${dateRange.end}`}{!dateRange.start && !dateRange.end && ' for all available data'}</div>
            </div>
          </div>
        )}

        <button className={`generate-btn ${isGenerating ? 'generating' : ''}`} onClick={handleGenerateReport} disabled={isGenerating}>
          {isGenerating ? <><span className="spinner"></span>Generating Report...</> : <><span>✨</span>Generate Report</>}
        </button>
      </div>
    </div>
  );
};

export default ReportGenerator;