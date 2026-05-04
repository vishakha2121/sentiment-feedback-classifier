import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { label: 'Features', url: '/features' },
      { label: 'Pricing', url: '/pricing' },
      { label: 'API', url: '/api' },
      { label: 'Documentation', url: '/docs' }
    ],
    Company: [
      { label: 'About Us', url: '/about' },
      { label: 'Blog', url: '/blog' },
      { label: 'Careers', url: '/careers' },
      { label: 'Press', url: '/press' }
    ],
    Resources: [
      { label: 'Help Center', url: '/help' },
      { label: 'Contact Support', url: '/support' },
      { label: 'Status', url: '/status' },
      { label: 'Privacy Policy', url: '/privacy' }
    ],
    Social: [
      { label: 'Twitter', url: 'https://twitter.com', icon: '🐦' },
      { label: 'GitHub', url: 'https://github.com', icon: '📦' },
      { label: 'LinkedIn', url: 'https://linkedin.com', icon: '🔗' },
      { label: 'Discord', url: 'https://discord.com', icon: '💬' }
    ]
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main Footer Content */}
        <div className="footer-main">
          {/* Brand Section */}
          <div className="footer-brand">
            <div className="brand-logo">
              <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" fill="url(#grad)" stroke="white" strokeWidth="2"/>
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#6366f1' }} />
                    <stop offset="100%" style={{ stopColor: '#8b5cf6' }} />
                  </linearGradient>
                </defs>
                <circle cx="38" cy="42" r="4" fill="white"/>
                <circle cx="62" cy="42" r="4" fill="white"/>
                <path d="M35 58 Q50 72 65 58" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
              </svg>
              <div className="brand-text">
                <h3>Sentiment AI</h3>
                <p>Feedback Classifier</p>
              </div>
            </div>
            <p className="brand-description">
              AI-powered customer feedback analysis with actionable insights and priority-based reporting.
            </p>
            <div className="brand-badge">
              <span className="badge">✨ AI-Powered</span>
              <span className="badge">🚀 Real-time</span>
              <span className="badge">📊 Analytics</span>
            </div>
          </div>

          {/* Links Sections */}
          <div className="footer-links">
            {Object.entries(footerLinks).map(([section, links]) => (
              <div key={section} className="links-section">
                <h4 className="section-title">{section}</h4>
                <ul className="links-list">
                  {links.map((link) => (
                    <li key={link.label}>
                      {link.url.startsWith('http') ? (
                        <a href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.icon && <span className="link-icon">{link.icon}</span>}
                          {link.label}
                        </a>
                      ) : (
                        <Link to={link.url}>
                          {link.icon && <span className="link-icon">{link.icon}</span>}
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="footer-newsletter">
          <div className="newsletter-content">
            <h4>Subscribe to Updates</h4>
            <p>Get the latest insights and feature updates directly to your inbox.</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Enter your email" className="newsletter-input" />
              <button type="submit" className="newsletter-btn">Subscribe</button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="bottom-content">
            <div className="copyright">
              <span>© {currentYear} Sentiment AI. All rights reserved.</span>
            </div>
            <div className="legal-links">
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
              <Link to="/cookies">Cookie Policy</Link>
            </div>
            <div className="made-with">
              <span>Made with</span>
              <span className="heart">❤️</span>
              <span>for better customer insights</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .footer {
          background: var(--footer-bg);
          border-top: 1px solid var(--border-color);
          margin-top: auto;
          position: relative;
          bottom: 0;
          width: 100%;
        }

        .footer-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 3rem 2rem 1.5rem;
        }

        /* Main Footer */
        .footer-main {
          display: grid;
          grid-template-columns: 1.5fr 2fr;
          gap: 3rem;
          margin-bottom: 2.5rem;
        }

        /* Brand Section */
        .footer-brand {
          max-width: 350px;
        }

        .brand-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .brand-text h3 {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          margin: 0;
        }

        .brand-text p {
          font-size: 0.75rem;
          color: var(--text-tertiary);
          margin: 0;
        }

        .brand-description {
          font-size: 0.875rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .brand-badge {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .badge {
          font-size: 0.7rem;
          padding: 0.25rem 0.5rem;
          background: var(--bg-tertiary);
          border-radius: var(--radius-full);
          color: var(--text-secondary);
        }

        /* Links Sections */
        .footer-links {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2rem;
        }

        .links-section .section-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }

        .links-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .links-list li {
          margin-bottom: 0.5rem;
        }

        .links-list a {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
          text-decoration: none;
          transition: color var(--transition-fast);
        }

        .links-list a:hover {
          color: var(--primary-500);
          transform: translateX(2px);
        }

        .link-icon {
          font-size: 0.9rem;
        }

        /* Newsletter Section */
        .footer-newsletter {
          padding: 2rem 0;
          margin-bottom: 2rem;
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
        }

        .newsletter-content {
          text-align: center;
          max-width: 500px;
          margin: 0 auto;
        }

        .newsletter-content h4 {
          font-size: 1rem;
          margin-bottom: 0.5rem;
        }

        .newsletter-content p {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 1rem;
        }

        .newsletter-form {
          display: flex;
          gap: 0.5rem;
          max-width: 400px;
          margin: 0 auto;
        }

        .newsletter-input {
          flex: 1;
          padding: 0.6rem 1rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.8rem;
        }

        .newsletter-input:focus {
          outline: none;
          border-color: var(--primary-500);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .newsletter-btn {
          padding: 0.6rem 1.25rem;
          background: linear-gradient(135deg, var(--primary-600), var(--secondary-600));
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-size: 0.8rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .newsletter-btn:hover {
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        /* Bottom Bar */
        .footer-bottom {
          padding-top: 1.5rem;
        }

        .bottom-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .copyright {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .legal-links {
          display: flex;
          gap: 1.5rem;
        }

        .legal-links a {
          font-size: 0.75rem;
          color: var(--text-tertiary);
          text-decoration: none;
          transition: color var(--transition-fast);
        }

        .legal-links a:hover {
          color: var(--primary-500);
        }

        .made-with {
          font-size: 0.75rem;
          color: var(--text-tertiary);
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .heart {
          animation: pulse 1.5s ease infinite;
          display: inline-block;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        /* Responsive Design */
        @media (max-width: 992px) {
          .footer-main {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          .footer-brand {
            max-width: 100%;
            text-align: center;
          }

          .brand-logo {
            justify-content: center;
          }

          .brand-badge {
            justify-content: center;
          }

          .footer-links {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
        }

        @media (max-width: 768px) {
          .footer-container {
            padding: 2rem 1rem 1rem;
          }

          .footer-links {
            grid-template-columns: repeat(2, 1fr);
          }

          .newsletter-form {
            flex-direction: column;
          }

          .bottom-content {
            flex-direction: column;
            text-align: center;
          }

          .legal-links {
            flex-wrap: wrap;
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .footer-links {
            grid-template-columns: 1fr;
            text-align: center;
          }

          .links-list a {
            justify-content: center;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;