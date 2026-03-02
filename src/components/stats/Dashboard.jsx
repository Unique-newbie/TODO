import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckSquare, Target, Timer, Trophy, Plus, ArrowRight } from 'lucide-react';
import './Dashboard.css';

export function Dashboard({ todoCounts, habitStats, pomodoroSessions = 0, achievementCount = 0 }) {
    const today = new Date();
    const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
    const dateStr = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    const greeting = today.getHours() < 12 ? 'Good Morning' : today.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div className="dashboard">
            {/* Welcome Section */}
            <motion.div
                className="dashboard-welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="dashboard-title">{greeting}</h1>
                <p className="dashboard-date">{dayName}, {dateStr}</p>
            </motion.div>

            {/* Stats Cards */}
            <div className="dashboard-stats">
                <motion.div
                    className="stat-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ y: -4 }}
                >
                    <Link to="/todos" className="stat-card-link">
                        <div className="stat-card-header">
                            <div className="stat-card-icon-wrapper icon-wrapper-primary">
                                <CheckSquare />
                            </div>
                            <ArrowRight className="stat-card-arrow" size={16} />
                        </div>
                        <div className="stat-card-content">
                            <span className="stat-card-value">{todoCounts.active}</span>
                            <span className="stat-card-label">Tasks to do</span>
                        </div>
                        <div className="stat-card-detail">
                            {todoCounts.completed} completed
                        </div>
                    </Link>
                </motion.div>

                <motion.div
                    className="stat-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    whileHover={{ y: -4 }}
                >
                    <Link to="/habits" className="stat-card-link">
                        <div className="stat-card-header">
                            <div className="stat-card-icon-wrapper icon-wrapper-success">
                                <Target />
                            </div>
                            <ArrowRight className="stat-card-arrow" size={16} />
                        </div>
                        <div className="stat-card-content">
                            <span className="stat-card-value">
                                {habitStats.completedToday}/{habitStats.totalToday}
                            </span>
                            <span className="stat-card-label">Habits today</span>
                        </div>
                        <div className="stat-card-detail">
                            {habitStats.completionRate}% complete
                        </div>
                    </Link>
                </motion.div>

                <motion.div
                    className="stat-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ y: -4 }}
                >
                    <Link to="/pomodoro" className="stat-card-link">
                        <div className="stat-card-header">
                            <div className="stat-card-icon-wrapper icon-wrapper-timer">
                                <Timer />
                            </div>
                            <ArrowRight className="stat-card-arrow" size={16} />
                        </div>
                        <div className="stat-card-content">
                            <span className="stat-card-value">{pomodoroSessions}</span>
                            <span className="stat-card-label">Focus sessions</span>
                        </div>
                        <div className="stat-card-detail">
                            {pomodoroSessions * 25} min focused
                        </div>
                    </Link>
                </motion.div>

                <motion.div
                    className="stat-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    whileHover={{ y: -4 }}
                >
                    <Link to="/achievements" className="stat-card-link">
                        <div className="stat-card-header">
                            <div className="stat-card-icon-wrapper icon-wrapper-achievement">
                                <Trophy />
                            </div>
                            <ArrowRight className="stat-card-arrow" size={16} />
                        </div>
                        <div className="stat-card-content">
                            <span className="stat-card-value">{achievementCount}</span>
                            <span className="stat-card-label">Achievements</span>
                        </div>
                        <div className="stat-card-detail">
                            Unlocked
                        </div>
                    </Link>
                </motion.div>
            </div>

            {/* Quick Actions */}
            <motion.div
                className="dashboard-actions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <h3 className="dashboard-section-title">Quick Actions</h3>
                <div className="dashboard-action-buttons">
                    <Link to="/todos" className="btn btn-primary">
                        <Plus size={18} />
                        Add Task
                    </Link>
                    <Link to="/pomodoro" className="btn btn-secondary">
                        <Timer size={18} />
                        Start Focus
                    </Link>
                    <Link to="/habits" className="btn btn-secondary">
                        <Target size={18} />
                        Track Habit
                    </Link>
                </div>
            </motion.div>

            {/* Alerts */}
            {(todoCounts.dueToday > 0 || todoCounts.overdue > 0) && (
                <div className="dashboard-alerts">
                    {todoCounts.dueToday > 0 && (
                        <motion.div
                            className="dashboard-alert"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.35 }}
                        >
                            <span className="dashboard-alert-icon">📅</span>
                            <span className="dashboard-alert-text">
                                {todoCounts.dueToday} task{todoCounts.dueToday > 1 ? 's' : ''} due today
                            </span>
                            <Link to="/todos" className="dashboard-alert-link">View →</Link>
                        </motion.div>
                    )}

                    {todoCounts.overdue > 0 && (
                        <motion.div
                            className="dashboard-alert dashboard-alert-warning"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <span className="dashboard-alert-icon">⚠️</span>
                            <span className="dashboard-alert-text">
                                {todoCounts.overdue} overdue task{todoCounts.overdue > 1 ? 's' : ''}
                            </span>
                            <Link to="/todos" className="dashboard-alert-link">View →</Link>
                        </motion.div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Dashboard;
