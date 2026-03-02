import { Zap } from 'lucide-react';
import ThemeToggle from '../ui/ThemeToggle';
import './Header.css';

export function Header({ isDark, onThemeToggle }) {
    return (
        <header className="header">
            <div className="header-left">
                <div className="header-logo-mobile">
                    <div className="header-logo-icon">
                        <Zap />
                    </div>
                    <span className="header-logo-text">Taskflow</span>
                </div>
            </div>

            <div className="header-right">
                <ThemeToggle isDark={isDark} onToggle={onThemeToggle} />
            </div>
        </header>
    );
}

export default Header;
