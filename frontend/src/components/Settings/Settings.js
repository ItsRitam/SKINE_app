import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="settings-container">
      <div className="settings-card">
        <h1>Settings</h1>
        <div className="setting-item">
          <div className="setting-label">
            <span className="setting-icon">{theme === 'light' ? <Sun /> : <Moon />}</span>
            <span>Theme</span>
          </div>
          <div className="setting-control">
            <label className="theme-toggle-switch">
              <input 
                type="checkbox" 
                checked={theme === 'dark'}
                onChange={toggleTheme} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>
        {/* Add more settings here in the future */}
      </div>
    </div>
  );
};

export default Settings;
