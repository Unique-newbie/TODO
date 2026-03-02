import { useState, useEffect, useCallback } from 'react';
import { db, XP_REWARDS, LEVELS, ACHIEVEMENTS, getTodayDate } from '../stores/db';
import confetti from 'canvas-confetti';

export function useGamification() {
    const [totalXP, setTotalXP] = useState(0);
    const [level, setLevel] = useState(1);
    const [unlockedAchievements, setUnlockedAchievements] = useState([]);
    const [dailyStats, setDailyStats] = useState({ tasksCompleted: 0, habitsCompleted: 0 });
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [newAchievement, setNewAchievement] = useState(null);

    // Load XP and achievements
    const loadData = async () => {
        try {
            const xpSetting = await db.settings.get('totalXP');
            const xp = xpSetting?.value || 0;
            setTotalXP(xp);
            setLevel(calculateLevel(xp));

            const achievements = await db.achievements.toArray();
            setUnlockedAchievements(achievements.map(a => a.achievementId));

            // Load today's stats
            const today = getTodayDate();
            const todayStats = await db.userStats.where('date').equals(today).first();
            if (todayStats) {
                setDailyStats({
                    tasksCompleted: todayStats.tasksCompleted || 0,
                    habitsCompleted: todayStats.habitsCompleted || 0
                });
            }
        } catch (error) {
            console.error('Error loading gamification data:', error);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Calculate level from XP
    const calculateLevel = (xp) => {
        for (let i = LEVELS.length - 1; i >= 0; i--) {
            if (xp >= LEVELS[i].xpRequired) {
                return LEVELS[i].level;
            }
        }
        return 1;
    };

    // Get level info
    const getLevelInfo = useCallback(() => {
        const currentLevelData = LEVELS.find(l => l.level === level) || LEVELS[0];
        const nextLevelData = LEVELS.find(l => l.level === level + 1);

        const xpInCurrentLevel = totalXP - currentLevelData.xpRequired;
        const xpForNextLevel = nextLevelData
            ? nextLevelData.xpRequired - currentLevelData.xpRequired
            : 0;

        return {
            level,
            title: currentLevelData.title,
            currentXP: totalXP,
            xpInLevel: xpInCurrentLevel,
            xpForNextLevel,
            progress: xpForNextLevel > 0 ? Math.round((xpInCurrentLevel / xpForNextLevel) * 100) : 100,
            isMaxLevel: !nextLevelData
        };
    }, [level, totalXP]);

    // Trigger celebration effects
    const celebrate = (type = 'default') => {
        const defaults = {
            spread: 360,
            ticks: 100,
            gravity: 0.5,
            decay: 0.94,
            startVelocity: 30,
            origin: { y: 0.6 }
        };

        switch (type) {
            case 'levelUp':
                confetti({
                    ...defaults,
                    particleCount: 150,
                    colors: ['#667eea', '#764ba2', '#8b5cf6', '#ec4899']
                });
                break;
            case 'achievement':
                confetti({
                    ...defaults,
                    particleCount: 100,
                    colors: ['#fbbf24', '#f59e0b', '#10b981']
                });
                break;
            case 'streak':
                confetti({
                    ...defaults,
                    particleCount: 80,
                    colors: ['#f97316', '#ef4444', '#fbbf24']
                });
                break;
            default:
                confetti({
                    ...defaults,
                    particleCount: 50,
                    colors: ['#667eea', '#10b981', '#3b82f6']
                });
        }
    };

    // Add XP
    const addXP = async (amount, reason = '') => {
        try {
            const newTotalXP = totalXP + amount;
            await db.settings.put({ key: 'totalXP', value: newTotalXP });

            const oldLevel = level;
            const newLevel = calculateLevel(newTotalXP);

            setTotalXP(newTotalXP);
            setLevel(newLevel);

            // Check for level up
            if (newLevel > oldLevel) {
                setShowLevelUp(true);
                celebrate('levelUp');
                setTimeout(() => setShowLevelUp(false), 3000);
            }

            return { xpGained: amount, newTotal: newTotalXP, leveledUp: newLevel > oldLevel };
        } catch (error) {
            console.error('Error adding XP:', error);
            throw error;
        }
    };

    // Record task completion
    const recordTaskCompletion = async () => {
        await addXP(XP_REWARDS.COMPLETE_TASK, 'Task completed');

        const today = getTodayDate();
        const todayStats = await db.userStats.where('date').equals(today).first();

        const newStats = {
            date: today,
            tasksCompleted: (todayStats?.tasksCompleted || 0) + 1,
            habitsCompleted: todayStats?.habitsCompleted || 0,
            xp: totalXP + XP_REWARDS.COMPLETE_TASK
        };

        if (todayStats) {
            await db.userStats.update(todayStats.id, newStats);
        } else {
            await db.userStats.add({ id: today, ...newStats });
        }

        setDailyStats(prev => ({ ...prev, tasksCompleted: newStats.tasksCompleted }));

        // Check achievements
        await checkTaskAchievements(newStats.tasksCompleted);
    };

    // Record habit completion
    const recordHabitCompletion = async (streak = 0) => {
        let xpToAdd = XP_REWARDS.COMPLETE_HABIT;

        // Streak bonuses
        if (streak === 3) xpToAdd += XP_REWARDS.STREAK_BONUS_3;
        if (streak === 7) xpToAdd += XP_REWARDS.STREAK_BONUS_7;
        if (streak === 14) xpToAdd += XP_REWARDS.STREAK_BONUS_14;
        if (streak === 30) xpToAdd += XP_REWARDS.STREAK_BONUS_30;

        if (streak >= 3) {
            celebrate('streak');
        }

        await addXP(xpToAdd, 'Habit completed');

        const today = getTodayDate();
        const todayStats = await db.userStats.where('date').equals(today).first();

        const newStats = {
            date: today,
            tasksCompleted: todayStats?.tasksCompleted || 0,
            habitsCompleted: (todayStats?.habitsCompleted || 0) + 1,
            xp: totalXP + xpToAdd
        };

        if (todayStats) {
            await db.userStats.update(todayStats.id, newStats);
        } else {
            await db.userStats.add({ id: today, ...newStats });
        }

        setDailyStats(prev => ({ ...prev, habitsCompleted: newStats.habitsCompleted }));

        // Check streak achievements
        await checkStreakAchievements(streak);
    };

    // Check and unlock achievements
    const checkTaskAchievements = async (totalTasks) => {
        const toCheck = [
            { id: 'first_task', condition: totalTasks >= 1 },
            { id: 'tasks_10', condition: totalTasks >= 10 },
            { id: 'tasks_50', condition: totalTasks >= 50 },
            { id: 'tasks_100', condition: totalTasks >= 100 }
        ];

        for (const check of toCheck) {
            if (check.condition && !unlockedAchievements.includes(check.id)) {
                await unlockAchievement(check.id);
            }
        }
    };

    const checkStreakAchievements = async (streak) => {
        const toCheck = [
            { id: 'streak_3', condition: streak >= 3 },
            { id: 'streak_7', condition: streak >= 7 },
            { id: 'streak_14', condition: streak >= 14 },
            { id: 'streak_30', condition: streak >= 30 }
        ];

        for (const check of toCheck) {
            if (check.condition && !unlockedAchievements.includes(check.id)) {
                await unlockAchievement(check.id);
            }
        }
    };

    // Unlock achievement
    const unlockAchievement = async (achievementId) => {
        const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
        if (!achievement || unlockedAchievements.includes(achievementId)) return;

        try {
            await db.achievements.add({
                achievementId,
                unlockedAt: new Date().toISOString()
            });

            setUnlockedAchievements(prev => [...prev, achievementId]);
            setNewAchievement(achievement);
            celebrate('achievement');

            // Award XP for achievement
            await addXP(achievement.xp, `Achievement: ${achievement.name}`);

            setTimeout(() => setNewAchievement(null), 4000);
        } catch (error) {
            console.error('Error unlocking achievement:', error);
        }
    };

    // Get all achievements with unlock status
    const getAllAchievements = useCallback(() => {
        return ACHIEVEMENTS.map(achievement => ({
            ...achievement,
            unlocked: unlockedAchievements.includes(achievement.id),
            unlockedAt: null // Could be fetched from db if needed
        }));
    }, [unlockedAchievements]);

    // Get motivational message based on progress
    const getMotivationalMessage = useCallback(() => {
        const levelInfo = getLevelInfo();
        const messages = [
            { condition: levelInfo.progress < 25, message: "Just getting started! Keep it up! 💪" },
            { condition: levelInfo.progress < 50, message: "You're making great progress! 🌟" },
            { condition: levelInfo.progress < 75, message: "Halfway to the next level! 🚀" },
            { condition: levelInfo.progress < 100, message: "Almost there! Push through! 🔥" },
            { condition: levelInfo.isMaxLevel, message: "You've reached the top! Legend! 👑" }
        ];

        return messages.find(m => m.condition)?.message || "Keep going! 🎯";
    }, [getLevelInfo]);

    return {
        totalXP,
        level,
        levelInfo: getLevelInfo(),
        dailyStats,
        unlockedAchievements,
        allAchievements: getAllAchievements(),
        showLevelUp,
        newAchievement,
        addXP,
        recordTaskCompletion,
        recordHabitCompletion,
        unlockAchievement,
        celebrate,
        getMotivationalMessage,
        xpRewards: XP_REWARDS,
        refresh: loadData
    };
}

export default useGamification;
