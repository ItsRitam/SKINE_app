import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Github, Mail, Info } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-title">SKIN-E</h3>
          <p className="footer-description">
            AI-powered skin disease detection and health assistant
          </p>
          <div className="footer-social">
            <a href="https://github.com/yourusername/skine-app" target="_blank" rel="noopener noreferrer" className="social-link">
              <Github size={20} />
            </a>
            <a href="mailto:contact@skine.app" className="social-link">
              <Mail size={20} />
            </a>
          </div>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/" className="footer-link">Home</Link></li>
            <li><Link to="/quiz" className="footer-link">Health Quiz</Link></li>
            <li><Link to="/about" className="footer-link">About Us</Link></li>
            <li><Link to="/privacy" className="footer-link">Privacy Policy</Link></li>
            <li><Link to="/terms" className="footer-link">Terms of Service</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <ul className="footer-contact">
            <li>Email: contact@skine.app</li>
            <li>Phone: +1 (555) 123-4567</li>
            <li>Location: San Francisco, CA</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; {currentYear} SKIN-E. Made with <Heart size={16} className="heart-icon" /> for better skin health.
        </p>
        <p className="disclaimer">
          <Info size={14} className="info-icon" /> This app is for informational purposes only and is not a substitute for professional medical advice.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
