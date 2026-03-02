import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// Global keyboard shortcuts hook
export function useKeyboardShortcuts({ onNewTask, onNewHabit, onToggleFocus }) {
    const navigate = useNavigate();

    const handleKeyDown = useCallback((event) => {
        // Don't trigger if user is typing in an input
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
            return;
        }

        // Ctrl/Cmd + key combinations
        const isModifier = event.ctrlKey || event.metaKey;

        if (isModifier) {
            switch (event.key.toLowerCase()) {
                case 'n':
                    // New task
                    event.preventDefault();
                    onNewTask?.();
                    break;
                case 'h':
                    // New habit / Go to habits
                    event.preventDefault();
                    navigate('/habits');
                    break;
                case 'p':
                    // Toggle pomodoro / Go to pomodoro
                    event.preventDefault();
                    navigate('/pomodoro');
                    break;
                case 'd':
                    // Go to dashboard
                    event.preventDefault();
                    navigate('/');
                    break;
                case 'k':
                    // Show command palette (future)
                    event.preventDefault();
                    console.log('Command palette - coming soon');
                    break;
            }
        }

        // Single key shortcuts (when not typing)
        if (!isModifier && !event.altKey && !event.shiftKey) {
            switch (event.key) {
                case '1':
                    navigate('/');
                    break;
                case '2':
                    navigate('/todos');
                    break;
                case '3':
                    navigate('/habits');
                    break;
                case '4':
                    navigate('/calendar');
                    break;
                case '5':
                    navigate('/pomodoro');
                    break;
                case '6':
                    navigate('/analytics');
                    break;
                case '7':
                    navigate('/achievements');
                    break;
                case '?':
                    // Show shortcuts help
                    console.log('Keyboard Shortcuts:');
                    console.log('1-7: Navigate pages');
                    console.log('Ctrl+N: New task');
                    console.log('Ctrl+H: Habits');
                    console.log('Ctrl+P: Pomodoro');
                    console.log('Ctrl+D: Dashboard');
                    break;
            }
        }
    }, [navigate, onNewTask, onNewHabit, onToggleFocus]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
}

export default useKeyboardShortcuts;
