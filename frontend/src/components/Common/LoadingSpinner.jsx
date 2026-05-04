import React from 'react';

const LoadingSpinner = ({ size = 'medium', text = 'Loading...', fullPage = false }) => {
  const sizes = {
    small: { width: 24, height: 24, borderWidth: 2 },
    medium: { width: 40, height: 40, borderWidth: 3 },
    large: { width: 56, height: 56, borderWidth: 4 }
  };

  const spinnerSize = sizes[size] || sizes.medium;

  if (fullPage) {
    return (
      <div className="fullpage-spinner">
        <div className="spinner-container">
          <div
            className="spinner"
            style={{
              width: spinnerSize.width,
              height: spinnerSize.height,
              borderWidth: spinnerSize.borderWidth
            }}
          />
          {text && <p className="spinner-text">{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="loading-spinner-container">
      <div
        className="spinner"
        style={{
          width: spinnerSize.width,
          height: spinnerSize.height,
          borderWidth: spinnerSize.borderWidth
        }}
      />
      {text && <span className="spinner-text">{text}</span>}

      <style jsx>{`
        .loading-spinner-container {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
        }

        .fullpage-spinner {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }

        .spinner-container {
          background: var(--card-bg);
          padding: 2rem;
          border-radius: var(--radius-lg);
          text-align: center;
          box-shadow: var(--shadow-xl);
        }

        .spinner {
          border: solid var(--border-color);
          border-top-color: var(--primary-500);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .spinner-text {
          margin-top: 1rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;