import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../controllers/AuthController';
import { User, LogOut, Brain, Award, MapPin, Home } from 'lucide-react';
import './Header.css';

const Header = ({ currentView, setCurrentView }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // Update mobile state on window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsDropdownOpen(false);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.user-menu')) {
        setIsDropdownOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  // Navigation items for the dropdown
  const navItems = [
    { path: '/', label: 'Dashboard', icon: <Home size={16} /> },
    { path: '/quiz', label: 'Quiz', icon: <Award size={16} /> },
    { 
      path: location.pathname, 
      label: currentView === 'analysis' ? 'Find Nearby' : 'Show Analysis', 
      icon: <MapPin size={16} />,
      onClick: () => setCurrentView(currentView === 'analysis' ? 'nearby' : 'analysis')
    }
  ];

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <Link to="/" className="logo">
            <Brain className="logo-icon" />
            <span className="logo-text">SKIN-E</span>
            <span className="logo-subtitle">AI Diagnosis</span>
          </Link>
        </div>

        {/* Only show nav items on desktop */}
        {!isMobile && (
          <nav className="nav">
            <Link to="/" className="nav-link">
              Dashboard
            </Link>
            {user && (
              <>
                <Link to="/quiz" className="nav-link">
                  <Award size={16} />
                  Quiz
                </Link>
                {location.pathname === '/' && (
                  <button 
                    className="nav-link btn-nearby" 
                    onClick={() => setCurrentView(currentView === 'analysis' ? 'nearby' : 'analysis')}
                  >
                    <MapPin size={16} />
                    {currentView === 'analysis' ? 'Find Nearby' : 'Show Analysis'}
                  </button>
                )}
              </>
            )}
          </nav>
        )}

        <div className="header-right">
          {user ? (
            <div className="user-menu">
              <button 
                className="user-button" 
                onClick={toggleDropdown}
                aria-expanded={isDropdownOpen}
                aria-label="User menu"
              >
                <div className="user-avatar">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" />
                  ) : (
                    <User size={20} />
                  )}
                </div>
                {!isMobile && (
                  <span className="user-name">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                )}
              </button>
              
              {isDropdownOpen && (
                <div className="dropdown-menu">
                  {/* Show email only on desktop */}
                  {!isMobile && (
                    <div className="dropdown-header">
                      <p className="dropdown-email">{user.email}</p>
                    </div>
                  )}
                  
                  {/* Mobile Navigation Items */}
                  {isMobile && (
                    <>
                      {navItems.map((item, index) => (
                        <button
                          key={index}
                          className="dropdown-item"
                           onClick={() => {
                            if (item.onClick) item.onClick();
                            if (item.path) navigate(item.path);
                            setIsDropdownOpen(false);
                          }}
                        >
                          {item.icon}
                          {item.label}
                        </button>
                      ))}
                      <div className="dropdown-divider"></div>
                    </>
                  )}
                  
                  {/* Common items */}
                  <Link to="/quiz" className="dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                    <Award size={16} />
                    Health Quiz
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
