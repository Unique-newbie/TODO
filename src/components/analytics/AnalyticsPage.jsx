import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp, TrendingDown, Target, CheckSquare, Timer,
    Flame, Calendar, BarChart2
} from 'lucide-react';
import { db, getTodayDate } from '../../stores/db';
import './AnalyticsPage.css';

export function AnalyticsPage({ todoCounts, habitStats, pomodoroSessions = 0 }) {
    const [weeklyData, setWeeklyData] = useState({
        tasksCompleted: [],
        habitsCompleted: [],
        focusMinutes: []
    });
    const [loading, setLoading] = useState(true);

    // Load weekly data
    useEffect(() => {
        const loadWeeklyData = async () => {
            try {
                const today = new Date();
                const tasksData = [];
                const habitsData = [];
                const focusData = [];

                // Fetch all data once
                const allTodos = await db.todos.toArray();
                const allCompletions = await db.habitCompletions.toArray();
                const focusSessions = await db.focusSessions?.toArray() || [];

                // Get past 7 days
                for (let i = 6; i >= 0; i--) {
                    const date = new Date(today);
                    date.setDate(date.getDate() - i);
                    const dateStr = date.toISOString().split('T')[0];
                    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

                    // Count completed tasks for this date
                    const completedTasks = allTodos.filter(t =>
                        t.completedAt && t.completedAt.startsWith(dateStr)
                    ).length;
                    tasksData.push({ day: dayName, value: completedTasks, date: dateStr });

                    // Count completed habits for this date
                    const completedHabits = allCompletions.filter(c =>
                        c.date === dateStr && c.value > 0
                    ).length;
                    habitsData.push({ day: dayName, value: completedHabits, date: dateStr });

                    // Focus minutes (from focus sessions if available)
                    const dayFocus = focusSessions.filter(s =>
                        s.date === dateStr || (s.completedAt && s.completedAt.startsWith(dateStr))
                    ).reduce((sum, s) => sum + (s.duration || 25), 0);
                    focusData.push({ day: dayName, value: dayFocus, date: dateStr });
                }

                // Calculate intensity and best hour from ALL sessions (or last 30 days)
                const recentSessions = await db.focusSessions?.orderBy('date').reverse().limit(50).toArray() || [];

                // Intensity Stats
                const intensityStats = recentSessions.reduce((acc, s) => {
                    const dur = s.duration || 25;
                    acc[dur] = (acc[dur] || 0) + 1;
                    return acc;
                }, {});

                // Best Focus Hour
                const hourCounts = {};
                recentSessions.forEach(s => {
                    if (s.completedAt) {
                        const date = new Date(s.completedAt);
                        const hour = date.getHours();
                        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
                    }
                });

                let bestHour = null;
                let maxCount = 0;
                Object.entries(hourCounts).forEach(([hour, count]) => {
                    if (count > maxCount) {
                        maxCount = count;
                        bestHour = parseInt(hour);
                    }
                });

                setWeeklyData({
                    tasksCompleted: tasksData,
                    habitsCompleted: habitsData,
                    focusMinutes: focusData,
                    intensityStats,
                    bestFocusHour: bestHour,
                    totalSessions: recentSessions.length
                });
            } catch (error) {
                console.error('Error loading analytics:', error);
            } finally {
                setLoading(false);
            }
        };

        loadWeeklyData();
    }, []);

    // Calculate totals and trends
    const stats = useMemo(() => {
        const thisWeekTasks = weeklyData.tasksCompleted.reduce((sum, d) => sum + d.value, 0);
        const thisWeekHabits = weeklyData.habitsCompleted.reduce((sum, d) => sum + d.value, 0);
        const thisWeekFocus = weeklyData.focusMinutes.reduce((sum, d) => sum + d.value, 0);

        return {
            tasksThisWeek: thisWeekTasks,
            habitsThisWeek: thisWeekHabits,
            focusThisWeek: thisWeekFocus,
            avgTasksPerDay: Math.round(thisWeekTasks / 7 * 10) / 10,
            avgHabitsPerDay: Math.round(thisWeekHabits / 7 * 10) / 10,
            avgFocusPerDay: Math.round(thisWeekFocus / 7)
        };
    }, [weeklyData]);

    // Find best day
    const bestDay = useMemo(() => {
        const combined = weeklyData.tasksCompleted.map((t, i) => ({
            day: t.day,
            total: t.value + weeklyData.habitsCompleted[i]?.value || 0
        }));
        return combined.reduce((best, d) => d.total > best.total ? d : best, { day: '-', total: 0 });
    }, [weeklyData]);

    // Max value for chart scaling
    const maxTaskValue = Math.max(...weeklyData.tasksCompleted.map(d => d.value), 1);
    const maxHabitValue = Math.max(...weeklyData.habitsCompleted.map(d => d.value), 1);

    if (loading) {
        return <div className="analytics-loading">Loading analytics...</div>;
    }

    return (
        <div className="analytics-page">
            {/* Summary Cards */}
            <div className="analytics-summary">
                <motion.div
                    className="analytics-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="analytics-card-icon icon-wrapper-primary">
                        <CheckSquare size={20} />
                    </div>
                    <div className="analytics-card-content">
                        <span className="analytics-card-value">{stats.tasksThisWeek}</span>
                        <span className="analytics-card-label">Tasks this week</span>
                    </div>
                    <div className="analytics-card-sub">
                        ~{stats.avgTasksPerDay}/day avg
                    </div>
                </motion.div>

                <motion.div
                    className="analytics-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <div className="analytics-card-icon icon-wrapper-success">
                        <Target size={20} />
                    </div>
                    <div className="analytics-card-content">
                        <span className="analytics-card-value">{stats.habitsThisWeek}</span>
                        <span className="analytics-card-label">Habits completed</span>
                    </div>
                    <div className="analytics-card-sub">
                        ~{stats.avgHabitsPerDay}/day avg
                    </div>
                </motion.div>

                <motion.div
                    className="analytics-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="analytics-card-icon icon-wrapper-timer">
                        <Timer size={20} />
                    </div>
                    <div className="analytics-card-content">
                        <span className="analytics-card-value">{stats.focusThisWeek}</span>
                        <span className="analytics-card-label">Focus minutes</span>
                    </div>
                    <div className="analytics-card-sub">
                        ~{stats.avgFocusPerDay} min/day
                    </div>
                </motion.div>

                <motion.div
                    className="analytics-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="analytics-card-icon icon-wrapper-achievement">
                        <Flame size={20} />
                    </div>
                    <div className="analytics-card-content">
                        <span className="analytics-card-value">{bestDay.day}</span>
                        <span className="analytics-card-label">Most productive day</span>
                    </div>
                    <div className="analytics-card-sub">
                        {bestDay.total} items completed
                    </div>
                </motion.div>
            </div>

            {/* Charts */}
            <div className="analytics-charts">
                <motion.div
                    className="analytics-chart-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <h3 className="analytics-chart-title">
                        <CheckSquare size={18} />
                        Tasks Completed
                    </h3>
                    <div className="analytics-bar-chart">
                        {weeklyData.tasksCompleted.map((d, i) => (
                            <div key={i} className="bar-column">
                                <div className="bar-wrapper">
                                    <motion.div
                                        className="bar bar-primary"
                                        initial={{ height: 0 }}
                                        animate={{ height: `${(d.value / maxTaskValue) * 100}%` }}
                                        transition={{ delay: 0.5 + i * 0.05 }}
                                    />
                                </div>
                                <span className="bar-label">{d.day}</span>
                                <span className="bar-value">{d.value}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    className="analytics-chart-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <h3 className="analytics-chart-title">
                        <Target size={18} />
                        Habits Completed
                    </h3>
                    <div className="analytics-bar-chart">
                        {weeklyData.habitsCompleted.map((d, i) => (
                            <div key={i} className="bar-column">
                                <div className="bar-wrapper">
                                    <motion.div
                                        className="bar bar-success"
                                        initial={{ height: 0 }}
                                        animate={{ height: `${(d.value / maxHabitValue) * 100}%` }}
                                        transition={{ delay: 0.6 + i * 0.05 }}
                                    />
                                </div>
                                <span className="bar-label">{d.day}</span>
                                <span className="bar-value">{d.value}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Focus Analysis */}
            {weeklyData.focusMinutes.length > 0 && (
                <div className="analytics-section">
                    <h3 className="analytics-section-title">
                        <Timer size={18} />
                        Focus Insights
                    </h3>
                    <div className="analytics-charts">
                        <motion.div
                            className="analytics-chart-card wide"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <h3 className="analytics-chart-title">Focus Distribution</h3>
                            <div className="analytics-bar-chart">
                                {weeklyData.focusMinutes.map((d, i) => (
                                    <div key={i} className="bar-column">
                                        <div className="bar-wrapper">
                                            <motion.div
                                                className="bar bar-focus"
                                                initial={{ height: 0 }}
                                                animate={{ height: `${(d.value / Math.max(...weeklyData.focusMinutes.map(m => m.value), 1)) * 100}%` }}
                                                transition={{ delay: 0.7 + i * 0.05 }}
                                            />
                                        </div>
                                        <span className="bar-label">{d.day}</span>
                                        <span className="bar-value">{d.value}m</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            )}

            {/* Today's snapshot */}
            <motion.div
                className="analytics-today"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
            >
                <h3 className="analytics-section-title">
                    <Calendar size={18} />
                    Today's Progress
                </h3>
                <div className="analytics-today-stats">
                    <div className="today-stat">
                        <span className="today-stat-value">{todoCounts?.active || 0}</span>
                        <span className="today-stat-label">Tasks remaining</span>
                    </div>
                    <div className="today-stat">
                        <span className="today-stat-value">{todoCounts?.completed || 0}</span>
                        <span className="today-stat-label">Tasks done</span>
                    </div>
                    <div className="today-stat">
                        <span className="today-stat-value">{habitStats?.completedToday || 0}/{habitStats?.totalToday || 0}</span>
                        <span className="today-stat-label">Habits</span>
                    </div>
                    <div className="today-stat">
                        <span className="today-stat-value">{pomodoroSessions}</span>
                        <span className="today-stat-label">Focus sessions</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default AnalyticsPage;
