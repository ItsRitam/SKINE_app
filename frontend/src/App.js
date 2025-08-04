import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './controllers/AuthController';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Dashboard from './components/Dashboard/Dashboard';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import About from './components/About/About';
import Quiz from './components/Quiz/Quiz';
import Profile from './components/Profile/Profile';
import History from './components/History/History';
import Settings from './components/Settings/Settings';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('analysis'); // 'analysis' or 'nearby'
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <div className="app-container">
            <Header currentView={currentView} setCurrentView={setCurrentView} />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Dashboard currentView={currentView} setCurrentView={setCurrentView} />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/about" element={<About />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/history" element={<History />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
