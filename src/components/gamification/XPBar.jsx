import { motion } from 'framer-motion';
import './XPBar.css';

export function XPBar({ levelInfo, showDetails = true }) {
    const { level, title, currentXP, xpInLevel, xpForNextLevel, progress, isMaxLevel } = levelInfo;

    return (
        <div className="xp-bar-container">
            <div className="xp-bar-header">
                <div className="xp-bar-level">
                    <span className="xp-bar-level-badge">Level {level}</span>
                    <span className="xp-bar-title">{title}</span>
                </div>
                {showDetails && (
                    <div className="xp-bar-xp">
                        {isMaxLevel ? (
                            <span className="xp-bar-max">MAX LEVEL ⭐</span>
                        ) : (
                            <span>{xpInLevel} / {xpForNextLevel} XP</span>
                        )}
                    </div>
                )}
            </div>

            <div className="xp-bar-track">
                <motion.div
                    className="xp-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ type: 'spring', duration: 0.8, bounce: 0.2 }}
                />
                <div className="xp-bar-glow" style={{ width: `${progress}%` }} />
            </div>

            {showDetails && (
                <div className="xp-bar-total">
                    Total XP: <strong>{currentXP.toLocaleString()}</strong>
                </div>
            )}
        </div>
    );
}

export default XPBar;
