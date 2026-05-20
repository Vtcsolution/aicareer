// frontend/src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        .footer-root {
          font-family: 'DM Sans', sans-serif;
          background: #111;
          color: #888;
          padding: 64px 24px 0;
        }
        .footer-inner {
          max-width: 1200px;
          margin: 0 auto;
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 48px;
          padding-bottom: 48px;
          border-bottom: 1px solid #222;
        }
        .footer-brand-name {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.1rem;
          color: #fafaf8;
          letter-spacing: -0.02em;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
        }
        .footer-brand-dot {
          width: 7px;
          height: 7px;
          background: #c8ff00;
          border-radius: 50%;
        }
        .footer-desc {
          font-size: 0.875rem;
          line-height: 1.7;
          color: #666;
          max-width: 240px;
        }
        .footer-col-title {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.78rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #fafaf8;
          margin-bottom: 18px;
        }
        .footer-col-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .footer-col-list li {
          font-size: 0.875rem;
          color: #666;
        }
        .footer-col-list a {
          color: #666;
          text-decoration: none;
          transition: color 0.15s;
        }
        .footer-col-list a:hover { color: #fafaf8; }
        .footer-bottom {
          padding: 20px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        .footer-bottom-text {
          font-size: 0.82rem;
          color: #444;
        }
        .footer-badge {
          font-family: 'Syne', sans-serif;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          background: #1a1a1a;
          border: 1px solid #2a2a2a;
          color: #666;
          padding: 5px 12px;
          border-radius: 20px;
        }
        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 36px;
          }
        }
        @media (max-width: 560px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .footer-root { padding: 48px 20px 0; }
        }
      `}</style>
      <footer className="footer-root">
        <div className="footer-inner">
          <div className="footer-grid">
            <div>
              <div className="footer-brand-name">
                <span className="footer-brand-dot" />
                Career Copilot
              </div>
              <p className="footer-desc">
                AI-powered career guidance helping professionals navigate their ideal path with clarity.
              </p>
            </div>

            <div>
              <div className="footer-col-title">Navigate</div>
              <ul className="footer-col-list">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about">About</Link></li>
                <li><Link to="/questions">Assessment</Link></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Features</div>
              <ul className="footer-col-list">
                <li>Career Matching</li>
                <li>Skill Gap Analysis</li>
                <li>AI Recommendations</li>
                <li>CV Optimization</li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Stack</div>
              <ul className="footer-col-list">
                <li>React + Vite</li>
                <li>Node / Express</li>
                <li>MongoDB</li>
                <li>OpenAI API</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span className="footer-bottom-text">© {currentYear} Career Copilot. All rights reserved.</span>
            <span className="footer-badge">Academic Project · MERN Stack</span>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;