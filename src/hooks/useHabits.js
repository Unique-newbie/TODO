import { useState, useEffect, useCallback } from 'react';
import { db, HABIT_CATEGORIES, FREQUENCIES, getTodayDate } from '../stores/db';
import { supabase } from '../services/supabase';
import { useAuth } from '../contexts/AuthContext';
import { v4 as uuidv4 } from 'uuid';

export function useHabits() {
    const { user } = useAuth();
    const [habits, setHabits] = useState([]);
    const [completions, setCompletions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(getTodayDate());

    // Load habits and completions
    const loadData = async () => {
        setLoading(true);
        try {
            if (user) {
                // Cloud Load
                const { data: cloudHabits, error: habitError } = await supabase
                    .from('habits')
                    .select('*')
                    .eq('archived', false)
                    .order('created_at', { ascending: true });

                if (habitError) throw habitError;

                const loadedHabits = cloudHabits.map(h => ({
                    ...h,
                    targetDays: h.target_days,
                    targetValue: h.target_value,
                    createdAt: h.created_at
                }));

                const { data: cloudCompletions, error: compError } = await supabase
                    .from('habit_completions')
                    .select('*');

                if (compError) throw compError;

                const loadedCompletions = cloudCompletions.map(c => ({
                    ...c,
                    habitId: c.habit_id,
                    completedAt: c.completed_at,
                    skipReason: c.skip_reason // Ensure this column exists or update schema
                }));

                setHabits(loadedHabits);
                setCompletions(loadedCompletions);
            } else {
                // Local Load
                const allHabits = await db.habits.filter(h => !h.archived).toArray();
                const allCompletions = await db.habitCompletions.toArray();
                setHabits(allHabits);
                setCompletions(allCompletions);
            }
        } catch (error) {
            console.error('Error loading habits:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    // Add a new habit
    const addHabit = async (habitData) => {
        const newHabit = {
            id: uuidv4(),
            title: habitData.title,
            description: habitData.description || '',
            category: habitData.category || 'other',
            frequency: habitData.frequency || 'daily',
            targetDays: habitData.targetDays || [0, 1, 2, 3, 4, 5, 6], // All days
            targetValue: habitData.targetValue || 1, // For quantity-based habits
            unit: habitData.unit || '', // e.g., "glasses", "minutes"
            color: habitData.color || HABIT_CATEGORIES.find(c => c.id === habitData.category)?.color || '#667eea',
            icon: habitData.icon || '✓',
            archived: false,
            createdAt: new Date().toISOString()
        };

        try {
            if (user) {
                const { error } = await supabase.from('habits').insert({
                    id: newHabit.id,
                    user_id: user.id,
                    title: newHabit.title,
                    description: newHabit.description,
                    category: newHabit.category,
                    frequency: newHabit.frequency,
                    target_days: newHabit.targetDays,
                    target_value: newHabit.targetValue,
                    unit: newHabit.unit,
                    color: newHabit.color,
                    icon: newHabit.icon,
                    archived: newHabit.archived,
                    created_at: newHabit.createdAt
                });
                if (error) throw error;
            } else {
                await db.habits.add(newHabit);
            }

            setHabits(prev => [...prev, newHabit]);
            return newHabit;
        } catch (error) {
            console.error('Error adding habit:', error);
            throw error;
        }
    };

    // Toggle habit completion for a date
    const toggleHabit = async (habitId, date = getTodayDate()) => {
        try {
            const existing = completions.find(c => c.habitId === habitId && c.date === date);

            if (existing) {
                // Remove completion
                if (user) {
                    const { error } = await supabase.from('habit_completions').delete().eq('id', existing.id);
                    if (error) throw error;
                } else {
                    await db.habitCompletions.delete(existing.id);
                }
                setCompletions(prev => prev.filter(c => c.id !== existing.id));
                return false;
            } else {
                // Add completion
                const newCompletion = {
                    id: uuidv4(),
                    habitId,
                    date,
                    value: 1,
                    completedAt: new Date().toISOString()
                };

                if (user) {
                    const { error } = await supabase.from('habit_completions').insert({
                        id: newCompletion.id,
                        user_id: user.id,
                        habit_id: newCompletion.habitId,
                        date: newCompletion.date,
                        value: newCompletion.value,
                        completed_at: newCompletion.completedAt
                    });
                    if (error) throw error;
                } else {
                    await db.habitCompletions.add(newCompletion);
                }

                setCompletions(prev => [...prev, newCompletion]);
                return true;
            }
        } catch (error) {
            console.error('Error toggling habit:', error);
            throw error;
        }
    };

    // Update habit value (for quantity-based habits)
    const updateHabitValue = async (habitId, value, date = getTodayDate()) => {
        try {
            const existing = completions.find(c => c.habitId === habitId && c.date === date);

            if (existing) {
                const updated = { ...existing, value };
                if (user) {
                    const { error } = await supabase
                        .from('habit_completions')
                        .update({ value: updated.value })
                        .eq('id', existing.id);
                    if (error) throw error;
                } else {
                    await db.habitCompletions.put(updated);
                }
                setCompletions(prev => prev.map(c => c.id === existing.id ? updated : c));
            } else {
                const newCompletion = {
                    id: uuidv4(),
                    habitId,
                    date,
                    value,
                    completedAt: new Date().toISOString()
                };
                if (user) {
                    const { error } = await supabase.from('habit_completions').insert({
                        id: newCompletion.id,
                        user_id: user.id,
                        habit_id: newCompletion.habitId,
                        date: newCompletion.date,
                        value: newCompletion.value,
                        completed_at: newCompletion.completedAt
                    });
                    if (error) throw error;
                } else {
                    await db.habitCompletions.add(newCompletion);
                }
                setCompletions(prev => [...prev, newCompletion]);
            }
        } catch (error) {
            console.error('Error updating habit value:', error);
            throw error;
        }
    };

    // Update habit
    const updateHabit = async (id, updates) => {
        try {
            const habit = habits.find(h => h.id === id);
            if (!habit) return null;

            // Map updates to snake_case
            const snakeUpdates = {};
            if (updates.title) snakeUpdates.title = updates.title;
            if (updates.description !== undefined) snakeUpdates.description = updates.description;
            if (updates.category) snakeUpdates.category = updates.category;
            if (updates.frequency) snakeUpdates.frequency = updates.frequency;
            if (updates.targetDays) snakeUpdates.target_days = updates.targetDays;
            if (updates.targetValue) snakeUpdates.target_value = updates.targetValue;
            if (updates.unit) snakeUpdates.unit = updates.unit;
            if (updates.color) snakeUpdates.color = updates.color;
            if (updates.icon) snakeUpdates.icon = updates.icon;
            if (updates.archived !== undefined) snakeUpdates.archived = updates.archived;

            const updatedHabit = { ...habit, ...updates };

            if (user) {
                const { error } = await supabase
                    .from('habits')
                    .update(snakeUpdates)
                    .eq('id', id);
                if (error) throw error;
            } else {
                await db.habits.put(updatedHabit);
            }

            setHabits(prev => prev.map(h => h.id === id ? updatedHabit : h));
            return updatedHabit;
        } catch (error) {
            console.error('Error updating habit:', error);
            throw error;
        }
    };

    // Archive habit (soft delete)
    const archiveHabit = async (id) => {
        try {
            await updateHabit(id, { archived: true });
            setHabits(prev => prev.filter(h => h.id !== id));
        } catch (error) {
            console.error('Error archiving habit:', error);
            throw error;
        }
    };

    // Skip habit with reason
    const skipHabit = async (habitId, reason, date = getTodayDate()) => {
        try {
            const existing = completions.find(c => c.habitId === habitId && c.date === date);

            if (existing) {
                const updated = { ...existing, skipReason: reason, value: 0 };
                if (user) {
                    const { error } = await supabase
                        .from('habit_completions')
                        .update({ skip_reason: reason, value: 0 })
                        .eq('id', existing.id);
                    if (error) throw error;
                } else {
                    await db.habitCompletions.put(updated);
                }
                setCompletions(prev => prev.map(c => c.id === existing.id ? updated : c));
            } else {
                const newCompletion = {
                    id: uuidv4(),
                    habitId,
                    date,
                    value: 0,
                    skipReason: reason,
                    completedAt: new Date().toISOString()
                };
                if (user) {
                    const { error } = await supabase.from('habit_completions').insert({
                        id: newCompletion.id,
                        user_id: user.id,
                        habit_id: newCompletion.habitId,
                        date: newCompletion.date,
                        value: newCompletion.value,
                        skip_reason: newCompletion.skipReason,
                        completed_at: newCompletion.completedAt
                    });
                    if (error) throw error;
                } else {
                    await db.habitCompletions.add(newCompletion);
                }
                setCompletions(prev => [...prev, newCompletion]);
            }
        } catch (error) {
            console.error('Error skipping habit:', error);
            throw error;
        }
    };

    // Delete habit permanently
    const deleteHabit = async (id) => {
        try {
            if (user) {
                const { error } = await supabase.from('habits').delete().eq('id', id);
                if (error) throw error;
                // Completions cascade delete in Supabase
            } else {
                await db.habits.delete(id);
                // Also delete completions
                const habitCompletions = completions.filter(c => c.habitId === id);
                await db.habitCompletions.bulkDelete(habitCompletions.map(c => c.id));
            }

            setHabits(prev => prev.filter(h => h.id !== id));
            setCompletions(prev => prev.filter(c => c.habitId !== id));
        } catch (error) {
            console.error('Error deleting habit:', error);
            throw error;
        }
    };

    // Check if habit is completed for a date
    const isHabitCompleted = useCallback((habitId, date = getTodayDate()) => {
        const habit = habits.find(h => h.id === habitId);
        const completion = completions.find(c => c.habitId === habitId && c.date === date);

        if (!habit || !completion) return false;
        return completion.value >= (habit.targetValue || 1);
    }, [habits, completions]);

    // Get habit completion value for a date
    const getHabitValue = useCallback((habitId, date = getTodayDate()) => {
        const completion = completions.find(c => c.habitId === habitId && c.date === date);
        return completion?.value || 0;
    }, [completions]);

    // Calculate streak for a habit
    const getStreak = useCallback((habitId) => {
        const habitCompletions = completions
            .filter(c => c.habitId === habitId && c.value > 0)
            .map(c => c.date)
            .sort()
            .reverse();

        if (habitCompletions.length === 0) return { current: 0, longest: 0 };

        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 1;

        const today = getTodayDate();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        // Check if current streak is active
        if (habitCompletions[0] === today || habitCompletions[0] === yesterdayStr) {
            currentStreak = 1;
            for (let i = 1; i < habitCompletions.length; i++) {
                const current = new Date(habitCompletions[i - 1]);
                const prev = new Date(habitCompletions[i]);
                const diffDays = Math.round((current - prev) / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    break;
                }
            }
        }

        // Calculate longest streak
        for (let i = 1; i < habitCompletions.length; i++) {
            const current = new Date(habitCompletions[i - 1]);
            const prev = new Date(habitCompletions[i]);
            const diffDays = Math.round((current - prev) / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                tempStreak++;
            } else {
                longestStreak = Math.max(longestStreak, tempStreak);
                tempStreak = 1;
            }
        }
        longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

        return { current: currentStreak, longest: longestStreak };
    }, [completions]);

    // Get completions for last N days (supports up to 90 days for monthly calendar)
    const getCompletionHistory = useCallback((habitId, days = 7) => {
        const history = [];
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const completion = completions.find(c => c.habitId === habitId && c.date === dateStr);
            history.push({
                date: dateStr,
                completed: completion ? completion.value > 0 : false,
                value: completion?.value || 0,
                skipReason: completion?.skipReason || null
            });
        }
        return history.reverse();
    }, [completions]);

    // Get today's habits that should be done
    const getTodayHabits = useCallback(() => {
        const today = new Date().getDay(); // 0-6 (Sunday-Saturday)
        return habits.filter(habit => {
            if (habit.frequency === 'daily') return true;
            if (habit.frequency === 'weekdays') return today >= 1 && today <= 5;
            if (habit.frequency === 'weekends') return today === 0 || today === 6;
            if (habit.frequency === 'custom') return habit.targetDays.includes(today);
            return true;
        });
    }, [habits]);

    // Stats
    const stats = {
        total: habits.length,
        completedToday: getTodayHabits().filter(h => isHabitCompleted(h.id)).length,
        totalToday: getTodayHabits().length,
        completionRate: getTodayHabits().length > 0
            ? Math.round((getTodayHabits().filter(h => isHabitCompleted(h.id)).length / getTodayHabits().length) * 100)
            : 0
    };

    return {
        habits,
        loading,
        selectedDate,
        setSelectedDate,
        addHabit,
        toggleHabit,
        updateHabitValue,
        updateHabit,
        archiveHabit,
        skipHabit,
        deleteHabit,
        isHabitCompleted,
        getHabitValue,
        getStreak,
        getCompletionHistory,
        getTodayHabits,
        stats,
        categories: HABIT_CATEGORIES,
        frequencies: FREQUENCIES,
        refresh: loadData
    };
}

export default useHabits;
