import React, { useState, useEffect } from 'react';

const ErrorAlert = ({ message, type = 'error', onClose, autoClose = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  const types = {
    error: {
      icon: '❌',
      bg: '#fee2e2',
      border: '#ef4444',
      text: '#dc2626'
    },
    warning: {
      icon: '⚠️',
      bg: '#fef3c7',
      border: '#f59e0b',
      text: '#d97706'
    },
    info: {
      icon: 'ℹ️',
      bg: '#dbeafe',
      border: '#3b82f6',
      text: '#2563eb'
    },
    success: {
      icon: '✅',
      bg: '#d1fae5',
      border: '#10b981',
      text: '#059669'
    }
  };

  const config = types[type] || types.error;

  useEffect(() => {
    if (autoClose > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, autoClose);
      return () => clearTimeout(timer);
    }
  }, [autoClose]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="error-alert" style={{ backgroundColor: config.bg, borderLeftColor: config.border }}>
      <div className="alert-content">
        <div className="alert-icon" style={{ color: config.text }}>{config.icon}</div>
        <div className="alert-message" style={{ color: config.text }}>
          {typeof message === 'string' ? message : message?.message || 'An error occurred'}
        </div>
        <button className="alert-close" onClick={handleClose} style={{ color: config.text }}>✕</button>
      </div>
      <div className="alert-progress" style={{ backgroundColor: config.border }}>
        <div className="alert-progress-bar" style={{ animationDuration: `${autoClose}ms` }} />
      </div>

      <style jsx>{`
        .error-alert {
          position: relative;
          border-radius: var(--radius-md);
          border-left: 4px solid;
          margin-bottom: 1rem;
          overflow: hidden;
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

        .alert-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1rem;
        }

        .alert-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .alert-message {
          flex: 1;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .alert-close {
          background: none;
          border: none;
          font-size: 1rem;
          cursor: pointer;
          padding: 0.25rem;
          opacity: 0.7;
          transition: opacity var(--transition-fast);
        }

        .alert-close:hover {
          opacity: 1;
        }

        .alert-progress {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
        }

        .alert-progress-bar {
          height: 100%;
          width: 100%;
          background-color: rgba(255, 255, 255, 0.5);
          animation: shrink linear forwards;
        }

        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
};

export default ErrorAlert;