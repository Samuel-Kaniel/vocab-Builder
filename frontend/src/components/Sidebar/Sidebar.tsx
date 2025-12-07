import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../services/api';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import './Sidebar.css';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = authService.isAuthenticated();
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    authService.logout();
    onClose();
    navigate('/');
  };

  const handleLinkClick = () => {
    onClose();
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <div 
        className={`sidebar-overlay ${isOpen ? 'active' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-logo">Vocab Builder</h2>
          <button className="sidebar-close" onClick={onClose} aria-label="Close menu">
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link 
            to="/" 
            className={`sidebar-link ${isActive('/') ? 'active' : ''}`}
            onClick={handleLinkClick}
          >
            <span className="sidebar-icon">🏠</span>
            <span>Home</span>
          </Link>
          
          {isAuthenticated && (
            <Link 
              to="/dashboard" 
              className={`sidebar-link ${isActive('/dashboard') ? 'active' : ''}`}
              onClick={handleLinkClick}
            >
              <span className="sidebar-icon">📊</span>
              <span>Dashboard</span>
            </Link>
          )}

          {isAuthenticated && (
            <Link 
              to="/quiz" 
              className={`sidebar-link ${isActive('/quiz') ? 'active' : ''}`}
              onClick={handleLinkClick}
            >
              <span className="sidebar-icon">🎯</span>
              <span>Quiz</span>
            </Link>
          )}

          <Link 
            to="/about" 
            className={`sidebar-link ${isActive('/about') ? 'active' : ''}`}
            onClick={handleLinkClick}
          >
            <span className="sidebar-icon">ℹ️</span>
            <span>About Us</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-theme">
            <span className="sidebar-theme-label">Theme</span>
            <ThemeToggle />
          </div>

          {isAuthenticated ? (
            <div className="sidebar-user">
              <div className="sidebar-user-info">
                <span className="sidebar-user-icon">👤</span>
                <span className="sidebar-username">{username}</span>
              </div>
              <button onClick={handleLogout} className="sidebar-logout">
                Logout
              </button>
            </div>
          ) : (
            <div className="sidebar-auth">
              <Link 
                to="/login" 
                className="sidebar-auth-btn sidebar-auth-login"
                onClick={handleLinkClick}
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="sidebar-auth-btn sidebar-auth-signup"
                onClick={handleLinkClick}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

