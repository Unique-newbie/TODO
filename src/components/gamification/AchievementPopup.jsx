import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import './AchievementPopup.css';

export function AchievementPopup({ achievement, onClose }) {
    if (!achievement) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="achievement-popup"
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
            >
                <button className="achievement-popup-close" onClick={onClose}>
                    <X size={16} />
                </button>

                <div className="achievement-popup-badge">
                    <Trophy className="achievement-popup-trophy" />
                </div>

                <div className="achievement-popup-content">
                    <span className="achievement-popup-label">Achievement Unlocked!</span>
                    <div className="achievement-popup-icon">{achievement.icon}</div>
                    <h3 className="achievement-popup-title">{achievement.name}</h3>
                    <p className="achievement-popup-description">{achievement.description}</p>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

export default AchievementPopup;
