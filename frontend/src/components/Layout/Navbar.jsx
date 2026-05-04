import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Navigation items
  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/analyzer', label: 'Analyze Feedback', icon: '🔍' },
    { path: '/reports', label: 'Reports', icon: '📈' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    if (newDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo Section */}
        <div className="navbar-logo">
          <Link to="/" className="logo-link">
            <div className="logo-icon">
              <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" fill="url(#grad)" stroke="white" strokeWidth="2"/>
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <circle cx="38" cy="42" r="4" fill="white"/>
                <circle cx="62" cy="42" r="4" fill="white"/>
                <path d="M35 58 Q50 72 65 58" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="logo-text">
              <span className="logo-title">Sentiment AI</span>
              <span className="logo-subtitle">Feedback Classifier</span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="navbar-links desktop-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Right Section */}
        <div className="navbar-actions">
          <button className="theme-toggle-btn" onClick={toggleDarkMode}>
            {isDarkMode ? '🌙' : '☀️'}
          </button>

          <div className="user-profile">
            <div className="user-avatar">
              <span className="user-initial">U</span>
            </div>
            <div className="user-info hide-on-mobile">
              <span className="user-name">Welcome Back</span>
              <span className="user-role">Analyst</span>
            </div>
          </div>

          <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
            <div className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-content">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`mobile-nav-link ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: var(--header-bg);
          border-bottom: 1px solid var(--border-color);
          transition: all var(--transition-normal);
        }

        .navbar-scrolled {
          box-shadow: var(--shadow-md);
          backdrop-filter: blur(10px);
          background: rgba(var(--header-bg-rgb), 0.95);
        }

        .navbar-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0.75rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .navbar-logo .logo-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
        }

        .logo-icon {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo-text {
          display: flex;
          flex-direction: column;
        }

        .logo-title {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .logo-subtitle {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .navbar-links {
          display: flex;
          gap: 0.5rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          text-decoration: none;
        }

        .nav-link:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .nav-link.active {
          background: var(--primary-50);
          color: var(--primary-600);
        }

        [data-theme="dark"] .nav-link.active {
          background: var(--primary-900);
          color: var(--primary-300);
        }

        .nav-icon {
          font-size: 1.1rem;
        }

        .nav-label {
          font-size: 0.875rem;
          font-weight: 500;
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .theme-toggle-btn {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          font-size: 1.25rem;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .theme-toggle-btn:hover {
          background: var(--primary-100);
          color: var(--primary-600);
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
          background: var(--bg-tertiary);
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-full);
          background: linear-gradient(135deg, var(--primary-500), var(--secondary-500));
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .user-initial {
          color: white;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .user-info {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .user-role {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .mobile-menu-btn {
          display: none;
          width: 40px;
          height: 40px;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          background: var(--bg-tertiary);
        }

        .hamburger {
          width: 20px;
          height: 16px;
          position: relative;
        }

        .hamburger span {
          position: absolute;
          left: 0;
          width: 100%;
          height: 2px;
          background: var(--text-primary);
          border-radius: 2px;
          transition: all var(--transition-fast);
        }

        .hamburger span:nth-child(1) { top: 0; }
        .hamburger span:nth-child(2) { top: 7px; }
        .hamburger span:nth-child(3) { top: 14px; }

        .hamburger.open span:nth-child(1) {
          transform: rotate(45deg);
          top: 7px;
        }

        .hamburger.open span:nth-child(2) {
          opacity: 0;
        }

        .hamburger.open span:nth-child(3) {
          transform: rotate(-45deg);
          top: 7px;
        }

        .mobile-menu {
          position: fixed;
          top: 65px;
          left: 0;
          right: 0;
          background: var(--header-bg);
          border-bottom: 1px solid var(--border-color);
          transform: translateY(-100%);
          transition: transform var(--transition-normal);
          z-index: 999;
        }

        .mobile-menu.open {
          transform: translateY(0);
        }

        .mobile-menu-content {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          text-decoration: none;
          transition: all var(--transition-fast);
        }

        .mobile-nav-link:hover,
        .mobile-nav-link.active {
          background: var(--primary-50);
          color: var(--primary-600);
        }

        @media (max-width: 768px) {
          .navbar-container {
            padding: 0.75rem 1rem;
          }
          .desktop-nav {
            display: none;
          }
          .mobile-menu-btn {
            display: flex;
          }
          .user-info {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .logo-subtitle {
            display: none;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;