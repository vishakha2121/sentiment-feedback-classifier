import React from 'react';

const Pagination = ({ currentPage, totalPages, onPageChange, siblingCount = 1 }) => {
  const generatePaginationItems = () => {
    const items = [];
    const totalItems = Math.min(totalPages, 7); // Max 7 items shown

    if (totalPages <= 7) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        items.push(i);
      }
    } else {
      // Show with ellipsis
      if (currentPage <= 4) {
        // Near start
        for (let i = 1; i <= 5; i++) items.push(i);
        items.push('...');
        items.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // Near end
        items.push(1);
        items.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) items.push(i);
      } else {
        // Middle
        items.push(1);
        items.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) items.push(i);
        items.push('...');
        items.push(totalPages);
      }
    }

    return items;
  };

  const paginationItems = generatePaginationItems();

  if (totalPages <= 1) return null;

  return (
    <div className="pagination-container">
      <button
        className="page-nav"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
      >
        <span className="nav-icon">←</span>
        <span className="nav-text">Previous</span>
      </button>

      <div className="page-numbers">
        {paginationItems.map((item, index) => (
          item === '...' ? (
            <span key={`ellipsis-${index}`} className="page-ellipsis">...</span>
          ) : (
            <button
              key={item}
              className={`page-number ${currentPage === item ? 'active' : ''}`}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        ))}
      </div>

      <button
        className="page-nav"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
      >
        <span className="nav-text">Next</span>
        <span className="nav-icon">→</span>
      </button>

      <div className="page-info">
        Page {currentPage} of {totalPages}
      </div>

      <style jsx>{`
        .pagination-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          padding: 1rem 0;
        }

        .page-nav {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-size: 0.875rem;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .page-nav:hover:not(:disabled) {
          background: var(--primary-500);
          color: white;
          border-color: var(--primary-500);
        }

        .page-nav:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .page-numbers {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .page-number,
        .page-ellipsis {
          min-width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 0.5rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          background: transparent;
          border: 1px solid transparent;
        }

        .page-number {
          background: var(--bg-tertiary);
          border-color: var(--border-color);
          color: var(--text-secondary);
        }

        .page-number:hover {
          background: var(--bg-secondary);
          border-color: var(--primary-300);
        }

        .page-number.active {
          background: var(--primary-500);
          border-color: var(--primary-500);
          color: white;
        }

        .page-ellipsis {
          color: var(--text-tertiary);
          cursor: default;
        }

        .page-info {
          font-size: 0.75rem;
          color: var(--text-tertiary);
          margin-left: 0.5rem;
        }

        @media (max-width: 640px) {
          .nav-text {
            display: none;
          }
          
          .page-nav {
            padding: 0.5rem;
          }
          
          .page-info {
            width: 100%;
            text-align: center;
            margin-top: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Pagination;