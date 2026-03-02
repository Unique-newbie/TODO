import { motion, AnimatePresence } from 'framer-motion';
import './LevelUpModal.css';

export function LevelUpModal({ show, levelInfo, onClose }) {
    if (!show) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="level-up-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            >
                <motion.div
                    className="level-up-modal"
                    initial={{ opacity: 0, scale: 0.5, y: 50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.5, y: 50 }}
                    transition={{ type: 'spring', duration: 0.5, bounce: 0.4 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="level-up-stars">✨</div>
                    <h2 className="level-up-title">Level Up!</h2>
                    <div className="level-up-level">{levelInfo.level}</div>
                    <p className="level-up-subtitle">{levelInfo.title}</p>
                    <p className="level-up-message">
                        You've reached a new level! Keep up the amazing work!
                    </p>
                    <button className="btn btn-primary" onClick={onClose}>
                        Awesome! 🎉
                    </button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

export default LevelUpModal;
