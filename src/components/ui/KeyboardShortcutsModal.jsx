import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Keyboard, Command, ArrowRight, X } from 'lucide-react';
import './KeyboardShortcutsModal.css';

const SHORTCUTS = [
    {
        category: 'Navigation', items: [
            { keys: ['1-7'], description: 'Navigate to page (Dashboard, Tasks, Habits, etc.)' },
            { keys: ['Ctrl', 'D'], description: 'Go to Dashboard' },
            { keys: ['Ctrl', 'H'], description: 'Go to Habits' },
            { keys: ['Ctrl', 'P'], description: 'Go to Pomodoro' }
        ]
    },
    {
        category: 'Actions', items: [
            { keys: ['Ctrl', 'N'], description: 'Create new task' },
            { keys: ['?'], description: 'Show shortcuts (console)' }
        ]
    }
];

export function KeyboardShortcutsModal({ isOpen, onClose }) {
    // Close on Escape
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            return () => document.removeEventListener('keydown', handleEscape);
        }
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="shortcuts-modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                >
                    <motion.div
                        className="shortcuts-modal"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="shortcuts-modal-header">
                            <div className="shortcuts-modal-title">
                                <Keyboard size={20} />
                                <h3>Keyboard Shortcuts</h3>
                            </div>
                            <button className="shortcuts-close-btn" onClick={onClose}>
                                <X size={18} />
                            </button>
                        </div>

                        <div className="shortcuts-modal-content">
                            {SHORTCUTS.map((section) => (
                                <div key={section.category} className="shortcuts-section">
                                    <h4 className="shortcuts-section-title">{section.category}</h4>
                                    <div className="shortcuts-list">
                                        {section.items.map((shortcut, idx) => (
                                            <div key={idx} className="shortcut-item">
                                                <div className="shortcut-keys">
                                                    {shortcut.keys.map((key, i) => (
                                                        <span key={i}>
                                                            <kbd className="shortcut-key">{key}</kbd>
                                                            {i < shortcut.keys.length - 1 && <span className="key-plus">+</span>}
                                                        </span>
                                                    ))}
                                                </div>
                                                <span className="shortcut-desc">{shortcut.description}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="shortcuts-modal-footer">
                            <span>Press <kbd>?</kbd> anytime to see shortcuts</span>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default KeyboardShortcutsModal;
