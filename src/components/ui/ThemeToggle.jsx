import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import './ThemeToggle.css';

export function ThemeToggle({ isDark, onToggle }) {
    return (
        <button
            className="theme-toggle"
            onClick={onToggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
            <motion.div
                className="theme-toggle-track"
                animate={{
                    background: isDark
                        ? 'linear-gradient(135deg, #1a1a2e 0%, #27272a 100%)'
                        : 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)'
                }}
            >
                <motion.div
                    className="theme-toggle-thumb"
                    animate={{ x: isDark ? 22 : 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                >
                    {isDark ? <Moon size={14} /> : <Sun size={14} />}
                </motion.div>
            </motion.div>
        </button>
    );
}

export default ThemeToggle;
