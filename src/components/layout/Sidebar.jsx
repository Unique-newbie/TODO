import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, CheckSquare, Target, Calendar, Timer, BarChart2, Trophy, Settings, Zap } from 'lucide-react';
import ThemeToggle from '../ui/ThemeToggle';
import SidebarProfile from './SidebarProfile';
import './Sidebar.css';

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/todos', icon: CheckSquare, label: 'Tasks' },
  { path: '/habits', icon: Target, label: 'Habits' },
  { path: '/calendar', icon: Calendar, label: 'Calendar' },
  { path: '/pomodoro', icon: Timer, label: 'Pomodoro' },
  { path: '/analytics', icon: BarChart2, label: 'Analytics' },
  { path: '/achievements', icon: Trophy, label: 'Achievements' },
  { path: '/settings', icon: Settings, label: 'Settings' }
];

export function Sidebar({ isDark, onThemeToggle }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <img src="/logo.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span className="sidebar-logo-text">Taskflow</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      className="sidebar-nav-indicator"
                      layoutId="sidebarIndicator"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                  <Icon className="sidebar-nav-icon" />
                  <span className="sidebar-nav-label">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <ThemeToggle isDark={isDark} onToggle={onThemeToggle} />
        <SidebarProfile />
      </div>
    </aside>
  );
}

export default Sidebar;
