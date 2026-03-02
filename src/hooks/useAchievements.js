import { useState, useEffect, useCallback, useRef } from 'react';
import { db, getTodayDate } from '../stores/db';
import confetti from 'canvas-confetti';

// Achievement definitions
const ACHIEVEMENTS = [
    // Task achievements
    { id: 'first_task', name: 'First Step', description: 'Complete your first task', icon: '🎯', category: 'tasks' },
    { id: 'tasks_10', name: 'Task Tackler', description: 'Complete 10 tasks', icon: '📋', category: 'tasks' },
    { id: 'tasks_50', name: 'Todo Titan', description: 'Complete 50 tasks', icon: '📝', category: 'tasks' },
    { id: 'tasks_100', name: 'Productivity Pro', description: 'Complete 100 tasks', icon: '🏆', category: 'tasks' },

    // Habit achievements
    { id: 'first_habit', name: 'Habit Starter', description: 'Create your first habit', icon: '🌱', category: 'habits' },
    { id: 'habits_5', name: 'Habit Builder', description: 'Create 5 habits', icon: '🔨', category: 'habits' },
    { id: 'perfect_day', name: 'Perfect Day', description: 'Complete all habits in a day', icon: '✨', category: 'habits' },

    // Streak achievements
    { id: 'streak_3', name: 'Getting Started', description: '3-day streak', icon: '🔥', category: 'streaks' },
    { id: 'streak_7', name: 'Week Warrior', description: '7-day streak', icon: '💪', category: 'streaks' },
    { id: 'streak_14', name: 'Fortnight Fighter', description: '14-day streak', icon: '⚔️', category: 'streaks' },
    { id: 'streak_30', name: 'Monthly Master', description: '30-day streak', icon: '👑', category: 'streaks' },

    // Focus achievements
    { id: 'first_focus', name: 'Focus Finder', description: 'Complete first focus session', icon: '🧘', category: 'focus' },
    { id: 'focus_10', name: 'Deep Worker', description: 'Complete 10 focus sessions', icon: '🧠', category: 'focus' },
    { id: 'focus_hour', name: 'Hour of Power', description: 'Focus for 1+ hours in a day', icon: '⏰', category: 'focus' },

    // Special achievements
    { id: 'early_bird', name: 'Early Bird', description: 'Complete a task before 7 AM', icon: '🐦', category: 'special' },
    { id: 'night_owl', name: 'Night Owl', description: 'Complete a task after 11 PM', icon: '🦉', category: 'special' }
];

export function useAchievements() {
    const [unlockedAchievements, setUnlockedAchievements] = useState([]);
    const [recentUnlock, setRecentUnlock] = useState(null);
    const [streakFreeze, setStreakFreeze] = useState({ available: true, lastUsed: null });
    const [stats, setStats] = useState({
        tasksCompleted: 0,
        habitsCreated: 0,
        focusSessions: 0,
        focusMinutes: 0,
        currentStreak: 0,
        longestStreak: 0
    });

    // Use refs to avoid stale closure issues
    const statsRef = useRef(stats);
    const unlockedRef = useRef(unlockedAchievements);

    useEffect(() => {
        statsRef.current = stats;
    }, [stats]);

    useEffect(() => {
        unlockedRef.current = unlockedAchievements;
    }, [unlockedAchievements]);

    // Load data
    const loadData = async () => {
        try {
            // Load unlocked achievements
            const achievements = await db.settings.get('achievements');
            if (achievements) {
                setUnlockedAchievements(achievements.value || []);
            }

            // Load streak freeze status
            const freeze = await db.settings.get('streakFreeze');
            if (freeze) {
                setStreakFreeze(freeze.value || { available: true, lastUsed: null });
            }

            // Load stats
            const savedStats = await db.settings.get('userStats');
            if (savedStats && savedStats.value) {
                setStats(savedStats.value);
            }
        } catch (error) {
            console.error('Error loading achievements:', error);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Save stats to DB
    const saveStats = async (newStats) => {
        await db.settings.put({ key: 'userStats', value: newStats });
        setStats(newStats);
    };

    // Unlock achievement
    const unlockAchievement = async (achievementId) => {
        const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
        if (!achievement) return false;

        // Check against ref to get latest state
        if (unlockedRef.current.includes(achievementId)) return false;

        const newUnlocked = [...unlockedRef.current, achievementId];
        await db.settings.put({ key: 'achievements', value: newUnlocked });
        setUnlockedAchievements(newUnlocked);
        setRecentUnlock(achievement);

        // Celebration
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });

        // Auto-clear notification after 4 seconds
        setTimeout(() => setRecentUnlock(null), 4000);

        return true;
    };

    // Check and unlock achievements based on action
    const checkAchievements = useCallback(async (action, data = {}) => {
        // Use ref to get latest stats
        const currentStats = { ...statsRef.current };

        switch (action) {
            case 'TASK_COMPLETE':
                currentStats.tasksCompleted = (currentStats.tasksCompleted || 0) + 1;
                await saveStats(currentStats);

                if (currentStats.tasksCompleted === 1) await unlockAchievement('first_task');
                if (currentStats.tasksCompleted >= 10) await unlockAchievement('tasks_10');
                if (currentStats.tasksCompleted >= 50) await unlockAchievement('tasks_50');
                if (currentStats.tasksCompleted >= 100) await unlockAchievement('tasks_100');

                // Time-based achievements
                const hour = new Date().getHours();
                if (hour < 7) await unlockAchievement('early_bird');
                if (hour >= 23) await unlockAchievement('night_owl');
                break;

            case 'HABIT_CREATE':
                currentStats.habitsCreated = (currentStats.habitsCreated || 0) + 1;
                await saveStats(currentStats);

                if (currentStats.habitsCreated === 1) await unlockAchievement('first_habit');
                if (currentStats.habitsCreated >= 5) await unlockAchievement('habits_5');
                break;

            case 'HABIT_COMPLETE':
                if (data.allComplete) {
                    await unlockAchievement('perfect_day');
                }
                break;

            case 'STREAK_UPDATE':
                const streak = data.streak || 0;
                currentStats.currentStreak = Math.max(currentStats.currentStreak || 0, streak);
                currentStats.longestStreak = Math.max(currentStats.longestStreak || 0, streak);
                await saveStats(currentStats);

                if (streak >= 3) await unlockAchievement('streak_3');
                if (streak >= 7) await unlockAchievement('streak_7');
                if (streak >= 14) await unlockAchievement('streak_14');
                if (streak >= 30) await unlockAchievement('streak_30');
                break;

            case 'FOCUS_COMPLETE':
                currentStats.focusSessions = (currentStats.focusSessions || 0) + 1;
                currentStats.focusMinutes = (currentStats.focusMinutes || 0) + (data.duration || 25);
                await saveStats(currentStats);

                if (currentStats.focusSessions === 1) await unlockAchievement('first_focus');
                if (currentStats.focusSessions >= 10) await unlockAchievement('focus_10');
                if (currentStats.focusMinutes >= 60) await unlockAchievement('focus_hour');
                break;
        }
    }, []);

    // Use streak freeze
    const useStreakFreeze = async () => {
        const now = new Date();
        const lastUsedDate = streakFreeze.lastUsed ? new Date(streakFreeze.lastUsed) : null;

        // Check if it's been a month since last use
        if (lastUsedDate) {
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            if (lastUsedDate > monthAgo) {
                return false; // Can't use yet
            }
        }

        const newFreeze = { available: false, lastUsed: now.toISOString() };
        await db.settings.put({ key: 'streakFreeze', value: newFreeze });
        setStreakFreeze(newFreeze);
        return true;
    };

    // Check if streak freeze is available
    const isStreakFreezeAvailable = () => {
        if (!streakFreeze.lastUsed) return true;
        const lastUsed = new Date(streakFreeze.lastUsed);
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return lastUsed <= monthAgo;
    };

    // Get weekly report data
    const getWeeklyReport = useCallback(async () => {
        const today = new Date();
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);

        // Get completed tasks this week
        const allTodos = await db.todos.toArray();
        const weekTasks = allTodos.filter(t => {
            if (!t.completedAt) return false;
            const completedDate = new Date(t.completedAt);
            return completedDate >= weekAgo && completedDate <= today;
        });

        // Get habit completions this week
        const allCompletions = await db.habitCompletions.toArray();
        const weekCompletions = allCompletions.filter(c => {
            const date = new Date(c.date);
            return date >= weekAgo && date <= today && c.value > 0;
        });

        // Get focus sessions this week
        const focusSessions = await db.focusSessions?.toArray() || [];
        const weekFocus = focusSessions.filter(s => {
            const date = new Date(s.completedAt || s.date);
            return date >= weekAgo && date <= today;
        });

        return {
            tasksCompleted: weekTasks.length,
            habitsCompleted: weekCompletions.length,
            focusSessions: weekFocus.length,
            focusMinutes: weekFocus.reduce((sum, s) => sum + (s.duration || 25), 0),
            achievementsUnlocked: unlockedRef.current.length
        };
    }, []);

    return {
        achievements: ACHIEVEMENTS,
        unlockedAchievements,
        recentUnlock,
        stats,
        streakFreeze: {
            available: isStreakFreezeAvailable(),
            use: useStreakFreeze
        },
        checkAchievements,
        unlockAchievement,
        getWeeklyReport,
        clearRecentUnlock: () => setRecentUnlock(null)
    };
}

export default useAchievements;
