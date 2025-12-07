import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import Sidebar from '../Sidebar/Sidebar';
import './Header.css';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAuthenticated = authService.isAuthenticated();
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      <header className="header">
        <div className="header-container">
          <div className="header-left">
            <button 
              className="menu-toggle"
              onClick={toggleSidebar}
              aria-label="Open menu"
            >
              ☰
            </button>
            <Link to="/" className="logo">
              <h1>Vocab Builder</h1>
            </Link>
          </div>
          
          <nav className="nav">
            <Link to="/" className="nav-link">Home</Link>
            {isAuthenticated && (
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
            )}
            <Link to="/about" className="nav-link">About Us</Link>
          </nav>

          <div className="auth-section">
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="user-menu">
                <span className="username">Welcome, {username}</span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn-login">Sign In</Link>
                <Link to="/register" className="btn-signup">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </header>
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
    </>
  );
};

export default Header;

