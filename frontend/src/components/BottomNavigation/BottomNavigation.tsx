import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authService } from '../../services/api';
import './BottomNavigation.css';

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const isAuthenticated = authService.isAuthenticated();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    {
      path: '/',
      label: 'Home',
      icon: '🏠',
      show: true,
    },
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: '📊',
      show: isAuthenticated,
    },
    {
      path: '/quiz',
      label: 'Quiz',
      icon: '🎯',
      show: isAuthenticated,
    },
    {
      path: '/about',
      label: 'About',
      icon: 'ℹ️',
      show: true,
    },
  ].filter(item => item.show);

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`bottom-nav-item ${isActive(item.path) ? 'active' : ''}`}
        >
          <span className="bottom-nav-icon">{item.icon}</span>
          <span className="bottom-nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default BottomNavigation;

