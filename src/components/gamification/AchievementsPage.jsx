import { motion } from 'framer-motion';
import { Trophy, Lock } from 'lucide-react';
import './AchievementsPage.css';

const CATEGORY_LABELS = {
    tasks: '📋 Tasks',
    habits: '🎯 Habits',
    streaks: '🔥 Streaks',
    focus: '🧠 Focus',
    special: '✨ Special'
};

export function AchievementsPage({ achievements, unlockedAchievements, stats }) {
    const unlockedCount = unlockedAchievements.length;
    const totalCount = achievements.length;
    const progress = Math.round((unlockedCount / totalCount) * 100);

    // Group by category
    const grouped = achievements.reduce((acc, achievement) => {
        const cat = achievement.category || 'special';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(achievement);
        return acc;
    }, {});

    return (
        <div className="achievements-page">
            {/* Header Stats */}
            <div className="achievements-header">
                <div className="achievements-progress-ring">
                    <svg viewBox="0 0 100 100">
                        <circle
                            cx="50" cy="50" r="45"
                            fill="none"
                            stroke="var(--bg-tertiary)"
                            strokeWidth="8"
                        />
                        <motion.circle
                            cx="50" cy="50" r="45"
                            fill="none"
                            stroke="url(#goldGradient)"
                            strokeWidth="8"
                            strokeLinecap="round"
                            initial={{ strokeDasharray: '283 283', strokeDashoffset: 283 }}
                            animate={{ strokeDashoffset: 283 - (progress / 100) * 283 }}
                            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                        />
                        <defs>
                            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#fcd34d" />
                                <stop offset="100%" stopColor="#f59e0b" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <div className="achievements-progress-content">
                        <Trophy className="achievements-trophy" />
                        <span className="achievements-count">{unlockedCount}/{totalCount}</span>
                    </div>
                </div>

                <div className="achievements-stats">
                    <div className="achievement-stat">
                        <span className="achievement-stat-value">{stats.tasksCompleted}</span>
                        <span className="achievement-stat-label">Tasks Done</span>
                    </div>
                    <div className="achievement-stat">
                        <span className="achievement-stat-value">{stats.focusSessions}</span>
                        <span className="achievement-stat-label">Focus Sessions</span>
                    </div>
                    <div className="achievement-stat">
                        <span className="achievement-stat-value">{stats.longestStreak}</span>
                        <span className="achievement-stat-label">Best Streak</span>
                    </div>
                </div>
            </div>

            {/* Achievement Categories */}
            {Object.entries(grouped).map(([category, categoryAchievements]) => (
                <div key={category} className="achievements-category">
                    <h3 className="achievements-category-title">
                        {CATEGORY_LABELS[category] || category}
                    </h3>
                    <div className="achievements-grid">
                        {categoryAchievements.map((achievement) => {
                            const isUnlocked = unlockedAchievements.includes(achievement.id);
                            return (
                                <motion.div
                                    key={achievement.id}
                                    className={`achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div className="achievement-card-icon">
                                        {isUnlocked ? (
                                            <span>{achievement.icon}</span>
                                        ) : (
                                            <Lock size={24} />
                                        )}
                                    </div>
                                    <div className="achievement-card-content">
                                        <h4 className="achievement-card-title">{achievement.name}</h4>
                                        <p className="achievement-card-desc">{achievement.description}</p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default AchievementsPage;
