import { useState, useEffect, useCallback, useRef } from 'react';
import { db, getTodayDate } from '../stores/db';
import { supabase } from '../services/supabase';
import { useAuth } from '../contexts/AuthContext';
import { v4 as uuidv4 } from 'uuid';

// Focus intensity presets
const INTENSITY_PRESETS = {
    light: { work: 15, shortBreak: 5, longBreak: 10, label: 'Light', icon: '🌿' },
    normal: { work: 25, shortBreak: 5, longBreak: 15, label: 'Normal', icon: '⏱️' },
    deep: { work: 45, shortBreak: 10, longBreak: 20, label: 'Deep', icon: '🎯' },
    extreme: { work: 90, shortBreak: 15, longBreak: 30, label: 'Extreme', icon: '🔥' }
};

// Break activity suggestions
const BREAK_ACTIVITIES = [
    { id: 'stretch', icon: '🧘', title: 'Stretch', description: 'Stand up and stretch your body' },
    { id: 'breathe', icon: '🌬️', title: 'Breathe', description: 'Take 5 deep breaths' },
    { id: 'water', icon: '💧', title: 'Hydrate', description: 'Drink a glass of water' },
    { id: 'eyes', icon: '👀', title: '20-20-20', description: 'Look 20ft away for 20 seconds' },
    { id: 'walk', icon: '🚶', title: 'Walk', description: 'Take a short walk' }
];

// Ambient sounds
const AMBIENT_SOUNDS = [
    { id: 'none', name: 'None', icon: '🔇' },
    { id: 'rain', name: 'Rain', icon: '🌧️' },
    { id: 'forest', name: 'Forest', icon: '🌲' },
    { id: 'cafe', name: 'Café', icon: '☕' },
    { id: 'whitenoise', name: 'White Noise', icon: '📻' }
];

export function usePomodoro() {
    const { user } = useAuth();
    // Core timer state
    const [mode, setMode] = useState('WORK'); // WORK, SHORT_BREAK, LONG_BREAK
    const [isRunning, setIsRunning] = useState(false);
    const [timeLeft, setTimeLeft] = useState(25 * 60);

    // Task linking
    const [linkedTask, setLinkedTask] = useState(null);
    const [linkedHabit, setLinkedHabit] = useState(null);
    const [taskSessions, setTaskSessions] = useState(0);
    const [targetSessions, setTargetSessions] = useState(4);

    // Settings
    const [intensity, setIntensity] = useState('normal');
    const [customDurations, setCustomDurations] = useState({ work: 25, shortBreak: 5, longBreak: 15 });
    const [ambientSound, setAmbientSound] = useState('none');
    const [autoStartBreaks, setAutoStartBreaks] = useState(false);
    const [autoStartWork, setAutoStartWork] = useState(false);

    // Session tracking
    const [sessionsCompleted, setSessionsCompleted] = useState(0);
    const [todayFocusMinutes, setTodayFocusMinutes] = useState(0);
    const [focusStreak, setFocusStreak] = useState(0);

    // Distraction tracking
    const [distractionCount, setDistractionCount] = useState(0);
    const [showResumePrompt, setShowResumePrompt] = useState(false);
    const [sessionNotes, setSessionNotes] = useState('');

    // Break suggestions
    const [suggestedActivity, setSuggestedActivity] = useState(null);

    // Toast/notification
    const [toast, setToast] = useState(null);
    const [lastAction, setLastAction] = useState(null);
    const [lastActionData, setLastActionData] = useState(null);

    const intervalRef = useRef(null);
    const startTimeRef = useRef(null);

    // Get current durations based on intensity or custom
    const getDurations = useCallback(() => {
        if (intensity === 'custom') {
            return customDurations;
        }
        return INTENSITY_PRESETS[intensity];
    }, [intensity, customDurations]);

    const durations = getDurations();

    // Mode configuration
    const modes = {
        WORK: { name: 'Focus', duration: durations.work * 60, color: '#6366f1' },
        SHORT_BREAK: { name: 'Short Break', duration: durations.shortBreak * 60, color: '#22c55e' },
        LONG_BREAK: { name: 'Long Break', duration: durations.longBreak * 60, color: '#06b6d4' }
    };

    const currentMode = modes[mode];
    const progress = ((currentMode.duration - timeLeft) / currentMode.duration) * 100;

    // Load today's stats
    useEffect(() => {
        const loadStats = async () => {
            const today = getTodayDate();
            let sessions = [];

            try {
                if (user) {
                    const { data, error } = await supabase
                        .from('focus_sessions')
                        .select('*')
                        .eq('date', today);
                    if (error) throw error;
                    sessions = data.map(s => ({ ...s, mode: s.mode || 'WORK' })); // handle potential null mode
                } else {
                    sessions = await db.focusSessions.where('date').equals(today).toArray() || [];
                }

                const minutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
                setTodayFocusMinutes(minutes);
                setSessionsCompleted(sessions.filter(s => s.mode === 'WORK').length);
            } catch (error) {
                console.error("Error loading focus stats:", error);
            }
        };
        loadStats();
    }, [user]);

    // Detect window blur (distraction)
    useEffect(() => {
        const handleBlur = () => {
            if (isRunning && mode === 'WORK') {
                setDistractionCount(prev => prev + 1);
                setShowResumePrompt(true);
                // Don't auto-pause, just track
            }
        };

        const handleFocus = () => {
            setShowResumePrompt(false);
        };

        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);
        return () => {
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }, [isRunning, mode]);

    // Timer tick
    const tick = useCallback(() => {
        setTimeLeft(prev => {
            if (prev <= 1) {
                // Timer complete
                handleSessionComplete();
                return 0;
            }
            return prev - 1;
        });
    }, [mode, sessionsCompleted, linkedTask, durations]);

    // Handle session completion
    const handleSessionComplete = async () => {
        setIsRunning(false);

        // Play completion sound
        playSound('complete');

        if (mode === 'WORK') {
            const newSessions = sessionsCompleted + 1;
            setSessionsCompleted(newSessions);

            // Update task sessions if linked
            if (linkedTask) {
                setTaskSessions(prev => prev + 1);
            }

            // Save focus session to DB
            const sessionData = {
                id: uuidv4(),
                date: getTodayDate(),
                duration: durations.work,
                mode: 'WORK',
                taskId: linkedTask?.id || null,
                taskTitle: linkedTask?.title || null,
                habitId: linkedHabit?.id || null,
                distractions: distractionCount,
                completedAt: new Date().toISOString()
            };

            if (user) {
                // Cloud Save
                await supabase.from('focus_sessions').insert({
                    id: sessionData.id,
                    user_id: user.id,
                    date: sessionData.date,
                    duration: sessionData.duration,
                    mode: sessionData.mode,
                    task_id: sessionData.taskId,
                    habit_id: sessionData.habitId,
                    distractions: sessionData.distractions,
                    completed_at: sessionData.completedAt
                });
            } else {
                // Local Save
                await db.focusSessions.add(sessionData);
            }

            setTodayFocusMinutes(prev => prev + durations.work);

            // Trigger achievement check
            setLastAction('FOCUS_COMPLETE');
            setLastActionData({ duration: durations.work, task: linkedTask });

            setToast({ message: `Focus session complete! ${newSessions} today`, type: 'success' });

            // Suggest break activity
            setSuggestedActivity(BREAK_ACTIVITIES[Math.floor(Math.random() * BREAK_ACTIVITIES.length)]);

            // Auto-switch to break
            const nextMode = newSessions % 4 === 0 ? 'LONG_BREAK' : 'SHORT_BREAK';
            setMode(nextMode);
            setTimeLeft(modes[nextMode].duration);
            setDistractionCount(0);

            if (autoStartBreaks) {
                setTimeout(() => setIsRunning(true), 1000);
            }
        } else {
            // Break finished
            setSuggestedActivity(null);
            setMode('WORK');
            setTimeLeft(modes.WORK.duration);

            if (autoStartWork) {
                setTimeout(() => setIsRunning(true), 1000);
            }
        }
    };

    // Timer interval
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(tick, 1000);
            if (!startTimeRef.current) {
                startTimeRef.current = Date.now();
            }
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, tick]);

    // Play sound
    const playSound = (type) => {
        try {
            const audio = new Audio();
            // Simple beep sound as base64
            audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleVMTCLa0vVZUKv39+O3NxMWqoYqGgYB9fnx7e3x9fn+BgoSGiIuOkZSXmpyen6Ghoa';
            audio.volume = 0.5;
            audio.play().catch(() => { });
        } catch (e) { }
    };

    // Controls
    const start = () => {
        setIsRunning(true);
        startTimeRef.current = Date.now();
    };

    const pause = () => {
        setIsRunning(false);
    };

    const toggle = () => setIsRunning(prev => !prev);

    const reset = () => {
        setIsRunning(false);
        setTimeLeft(modes[mode].duration);
        setDistractionCount(0);
        startTimeRef.current = null;
    };

    const switchMode = (newMode) => {
        setIsRunning(false);
        setMode(newMode);
        setTimeLeft(modes[newMode].duration);
        setSuggestedActivity(null);
        setDistractionCount(0);
    };

    // Link task to focus session
    const linkTask = (task) => {
        setLinkedTask(task);
        setTaskSessions(0);
        setTargetSessions(task?.effort === 'deep' ? 4 : task?.effort === 'medium' ? 2 : 1);
    };

    const unlinkTask = () => {
        setLinkedTask(null);
        setTaskSessions(0);
    };

    // Link habit
    const linkHabit = (habit) => {
        setLinkedHabit(habit);
    };

    // Change intensity
    const changeIntensity = (newIntensity) => {
        setIntensity(newIntensity);
        if (newIntensity !== 'custom') {
            const preset = INTENSITY_PRESETS[newIntensity];
            setTimeLeft(preset.work * 60);
        }
    };

    // Update custom duration
    const updateCustomDuration = (type, value) => {
        setCustomDurations(prev => ({ ...prev, [type]: value }));
        if (type === 'work' && mode === 'WORK') {
            setTimeLeft(value * 60);
        }
    };

    // Format time
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Get focus stats
    const getFocusStats = async () => {
        const today = getTodayDate();
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekAgoStr = weekAgo.toISOString().split('T')[0];

        let sessions = [];

        try {
            if (user) {
                const { data, error } = await supabase
                    .from('focus_sessions')
                    .select('*')
                    .gte('date', weekAgoStr); // Fetch last 7 days + today roughly

                if (error) throw error;
                sessions = data.map(s => ({
                    ...s,
                    completedAt: s.completed_at
                }));
            } else {
                sessions = await db.focusSessions.toArray() || [];
            }
        } catch (error) {
            console.error("Error fetching focus stats:", error);
            return { todayMinutes: 0, todaySessions: 0, weekMinutes: 0, weekSessions: 0, bestHour: null, totalSessions: 0 };
        }

        const todaySessions = sessions.filter(s => s.date === today);
        const weekSessions = sessions.filter(s => new Date(s.date) >= weekAgo);

        // Best focus hours
        const hourCounts = {};
        sessions.forEach(s => {
            if (s.completedAt) {
                const hour = new Date(s.completedAt).getHours();
                hourCounts[hour] = (hourCounts[hour] || 0) + 1;
            }
        });
        const bestHour = Object.entries(hourCounts)
            .sort((a, b) => b[1] - a[1])[0]?.[0];

        return {
            todayMinutes: todayFocusMinutes,
            todaySessions: todaySessions.length,
            weekMinutes: weekSessions.reduce((sum, s) => sum + (s.duration || 0), 0),
            weekSessions: weekSessions.length,
            bestHour: bestHour ? `${bestHour}:00` : null,
            totalSessions: sessions.length
        };
    };

    return {
        // Timer state
        mode,
        modeName: currentMode.name,
        modeColor: currentMode.color,
        timeLeft,
        formattedTime: formatTime(timeLeft),
        isRunning,
        progress,

        // Task linking
        linkedTask,
        linkedHabit,
        taskSessions,
        targetSessions,
        linkTask,
        unlinkTask,
        linkHabit,

        // Settings
        intensity,
        changeIntensity,
        customDurations,
        updateCustomDuration,
        ambientSound,
        setAmbientSound,
        autoStartBreaks,
        setAutoStartBreaks,
        autoStartWork,
        setAutoStartWork,
        intensityPresets: INTENSITY_PRESETS,

        // Session stats
        sessionsCompleted,
        todayFocusMinutes,
        focusStreak,
        distractionCount,
        showResumePrompt,
        setShowResumePrompt,

        // Break
        suggestedActivity,
        breakActivities: BREAK_ACTIVITIES,
        ambientSounds: AMBIENT_SOUNDS,

        // Controls
        start,
        pause,
        toggle,
        reset,
        switchMode,
        modes,

        // Stats
        getFocusStats,

        // Toast
        toast,
        lastAction,
        lastActionData,

        // Notes
        sessionNotes,
        setSessionNotes
    };
}

export default usePomodoro;
