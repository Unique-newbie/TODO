import { NavLink } from 'react-router-dom';
import { Home, CheckSquare, Target, Calendar, Timer } from 'lucide-react';
import './BottomNav.css';

const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/todos', icon: CheckSquare, label: 'Tasks' },
    { path: '/calendar', icon: Calendar, label: 'Calendar' },
    { path: '/habits', icon: Target, label: 'Habits' },
    { path: '/pomodoro', icon: Timer, label: 'Focus' }
];

export function BottomNav() {
    return (
        <nav className="bottom-nav">
            {navItems.map((item) => {
                const Icon = item.icon;
                return (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
                    >
                        <Icon className="bottom-nav-icon" />
                        <span className="bottom-nav-label">{item.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}

export default BottomNav;
