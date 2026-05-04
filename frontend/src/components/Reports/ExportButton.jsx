import React, { useState } from 'react';
import axios from 'axios';

const ExportButton = ({ reportId, reportData, buttonText = 'Export Report', variant = 'primary' }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const exportFormats = [
    { id: 'json', label: 'JSON', icon: '🔧', description: 'Raw data format for developers' },
    { id: 'csv', label: 'CSV', icon: '📊', description: 'Spreadsheet compatible format' },
    { id: 'pdf', label: 'PDF', icon: '📄', description: 'Printable document format' }
  ];

  const exportReport = async (format) => {
    setIsExporting(true);
    setShowMenu(false);
    
    try {
      if (format === 'json') {
        // Export as JSON
        const response = await axios.get(`http://localhost:8000/api/reports/export/${reportId}/json`);
        const data = response.data;
        
        // Download JSON file
        const jsonStr = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `report_${reportId}_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
      } else if (format === 'csv' && reportData) {
        // Export as CSV
        const csvData = convertToCSV(reportData);
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `report_${reportId}_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
      } else if (format === 'pdf') {
        // For PDF, we'll use browser's print functionality
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
          <html>
            <head>
              <title>Report Export</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #333; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
              </style>
            </head>
            <body>
              <h1>Sentiment Feedback Report</h1>
              <pre>${JSON.stringify(reportData, null, 2)}</pre>
              <script>window.print();</script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export report. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const convertToCSV = (data) => {
    if (!data) return '';
    
    // Flatten the data for CSV export
    const flatData = {
      'Report ID': reportId,
      'Generated At': new Date().toISOString(),
      'Total Feedback': data.total_feedbacks || 0,
      'Positive Count': data.positive_count || 0,
      'Negative Count': data.negative_count || 0,
      'Neutral Count': data.neutral_count || 0,
      'Mixed Count': data.mixed_count || 0
    };
    
    const headers = Object.keys(flatData);
    const rows = [headers, headers.map(h => flatData[h])];
    
    return rows.map(row => row.join(',')).join('\n');
  };

  const handleExportClick = () => {
    if (exportFormats.length === 1) {
      exportReport(exportFormats[0].id);
    } else {
      setShowMenu(!showMenu);
    }
  };

  return (
    <div className="export-button-container">
      <button
        className={`export-btn ${variant}`}
        onClick={handleExportClick}
        disabled={isExporting}
      >
        {isExporting ? (
          <>
            <span className="spinner-small"></span>
            Exporting...
          </>
        ) : (
          <>
            <span className="btn-icon">📎</span>
            {buttonText}
            {exportFormats.length > 1 && <span className="dropdown-icon">▼</span>}
          </>
        )}
      </button>

      {showMenu && (
        <>
          <div className="menu-overlay" onClick={() => setShowMenu(false)} />
          <div className="export-menu">
            {exportFormats.map(format => (
              <button
                key={format.id}
                className="menu-item"
                onClick={() => exportReport(format.id)}
              >
                <span className="menu-icon">{format.icon}</span>
                <div className="menu-content">
                  <span className="menu-label">{format.label}</span>
                  <span className="menu-description">{format.description}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <style jsx>{`
        .export-button-container {
          position: relative;
          display: inline-block;
        }

        .export-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
          border: none;
        }

        .export-btn.primary {
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
        }

        .export-btn.secondary {
          background: var(--bg-tertiary);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
        }

        .export-btn.outline {
          background: transparent;
          color: var(--primary-600);
          border: 1px solid var(--primary-600);
        }

        .export-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .export-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .dropdown-icon {
          font-size: 0.7rem;
          margin-left: 0.25rem;
        }

        .spinner-small {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .menu-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 998;
        }

        .export-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 0.5rem;
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          z-index: 999;
          min-width: 220px;
          overflow: hidden;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: 100%;
          padding: 0.75rem 1rem;
          background: none;
          border: none;
          cursor: pointer;
          transition: background var(--transition-fast);
          text-align: left;
        }

        .menu-item:hover {
          background: var(--bg-tertiary);
        }

        .menu-icon {
          font-size: 1.25rem;
        }

        .menu-content {
          flex: 1;
        }

        .menu-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-primary);
        }

        .menu-description {
          display: block;
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }
      `}</style>
    </div>
  );
};

export default ExportButton;