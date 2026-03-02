import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play, Pause, RotateCcw, Coffee, Brain, Target, X, ChevronDown,
    Zap, Flame, Leaf, Timer, Eye, Droplets, Activity, Volume2, CheckCircle2
} from 'lucide-react';
import './Pomodoro.css';

export function Pomodoro({
    // Timer state
    mode,
    modeName,
    modeColor,
    formattedTime,
    isRunning,
    progress,
    sessionsCompleted,
    todayFocusMinutes,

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
    intensityPresets,
    customDurations,
    updateCustomDuration,
    autoStartBreaks,
    setAutoStartBreaks,

    // Distraction
    distractionCount,
    showResumePrompt,
    setShowResumePrompt,

    // Break
    suggestedActivity,
    breakActivities,

    // Controls
    toggle,
    reset,
    switchMode,
    modes,

    // External
    tasks = [],
    onSessionComplete
}) {
    const [showTaskSelector, setShowTaskSelector] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const location = useLocation();

    // Auto-link habit from navigation state
    useEffect(() => {
        if (location.state?.habitId && location.state?.habitTitle) {
            linkHabit({
                id: location.state.habitId,
                title: location.state.habitTitle
            });
        }
    }, [location.state, linkHabit]);

    // Filter active tasks
    const activeTasks = tasks.filter(t => !t.completed);

    return (
        <div className="pomodoro-enhanced">
            {/* Task Linking Section */}
            <div className="pomodoro-task-section">
                {linkedTask ? (
                    <motion.div
                        className="pomodoro-linked-task"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Target size={16} />
                        <span className="linked-task-title">Focus on: {linkedTask.title}</span>
                        <div className="linked-task-progress">
                            <span className="task-sessions">{taskSessions}/{targetSessions}</span>
                            <span className="task-sessions-label">sessions</span>
                        </div>
                        <button className="btn-icon" onClick={unlinkTask} title="Unlink task">
                            <X size={14} />
                        </button>
                    </motion.div>
                ) : linkedHabit ? (
                    <motion.div
                        className="pomodoro-linked-task habit-focused"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Zap size={16} />
                        <span className="linked-task-title">Building Habit: {linkedHabit.title}</span>
                    </motion.div>
                ) : (
                    <button
                        className="pomodoro-select-task"
                        onClick={() => setShowTaskSelector(true)}
                    >
                        <Target size={16} />
                        <span>Select a task to focus on</span>
                        <ChevronDown size={14} />
                    </button>
                )}
            </div>

            {/* Intensity Selector */}
            <div className="pomodoro-intensity">
                {Object.entries(intensityPresets || {}).map(([key, preset]) => (
                    <button
                        key={key}
                        className={`intensity-btn ${intensity === key ? 'active' : ''}`}
                        onClick={() => changeIntensity(key)}
                        title={`${preset.work} min focus`}
                    >
                        <span className="intensity-icon">{preset.icon}</span>
                        <span className="intensity-label">{preset.label}</span>
                    </button>
                ))}
            </div>

            {/* Mode Tabs */}
            <div className="pomodoro-modes">
                <button
                    className={`pomodoro-mode-btn ${mode === 'WORK' ? 'active' : ''}`}
                    onClick={() => switchMode('WORK')}
                >
                    <Brain size={14} />
                    Focus
                </button>
                <button
                    className={`pomodoro-mode-btn ${mode === 'SHORT_BREAK' ? 'active' : ''}`}
                    onClick={() => switchMode('SHORT_BREAK')}
                >
                    <Coffee size={14} />
                    Short
                </button>
                <button
                    className={`pomodoro-mode-btn ${mode === 'LONG_BREAK' ? 'active' : ''}`}
                    onClick={() => switchMode('LONG_BREAK')}
                >
                    <Coffee size={14} />
                    Long
                </button>
            </div>

            {/* Timer Display */}
            <div className="pomodoro-timer-wrapper">
                <svg className="pomodoro-ring" viewBox="0 0 100 100">
                    <circle
                        className="pomodoro-ring-bg"
                        cx="50" cy="50" r="45"
                        fill="none"
                        strokeWidth="4"
                    />
                    <motion.circle
                        className="pomodoro-ring-progress"
                        cx="50" cy="50" r="45"
                        fill="none"
                        strokeWidth="4"
                        strokeLinecap="round"
                        style={{ stroke: modeColor }}
                        initial={{ strokeDasharray: '283 283', strokeDashoffset: 283 }}
                        animate={{ strokeDashoffset: 283 - (progress / 100) * 283 }}
                        transition={{ duration: 0.5 }}
                    />
                </svg>
                <div className="pomodoro-timer-content">
                    <span className="pomodoro-time">{formattedTime}</span>
                    <span className="pomodoro-mode-label">{modeName}</span>
                    {linkedTask && mode === 'WORK' && (
                        <span className="pomodoro-task-hint">{linkedTask.title}</span>
                    )}
                </div>
            </div>

            {/* Distraction Counter (during work) */}
            {mode === 'WORK' && distractionCount > 0 && (
                <motion.div
                    className="pomodoro-distraction"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <Eye size={14} />
                    <span>{distractionCount} distraction{distractionCount !== 1 ? 's' : ''}</span>
                </motion.div>
            )}

            {/* Break Activity Suggestion */}
            <AnimatePresence>
                {suggestedActivity && mode !== 'WORK' && (
                    <motion.div
                        className="break-activity"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <span className="break-activity-icon">{suggestedActivity.icon}</span>
                        <div className="break-activity-content">
                            <strong>{suggestedActivity.title}</strong>
                            <span>{suggestedActivity.description}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Controls */}
            <div className="pomodoro-controls">
                <button className="pomodoro-btn-reset" onClick={reset} title="Reset">
                    <RotateCcw size={18} />
                </button>
                <motion.button
                    className="pomodoro-btn-main"
                    onClick={toggle}
                    style={{ '--btn-color': modeColor }}
                    whileTap={{ scale: 0.95 }}
                >
                    {isRunning ? <Pause size={24} /> : <Play size={24} />}
                </motion.button>
                <div className="pomodoro-sessions">
                    <span className="pomodoro-sessions-count">{sessionsCompleted}</span>
                    <span className="pomodoro-sessions-label">sessions</span>
                </div>
            </div>

            {/* Today's Stats */}
            <div className="pomodoro-today-stats">
                <div className="today-stat">
                    <Timer size={14} />
                    <span>{todayFocusMinutes || 0} min focused today</span>
                </div>
            </div>

            {/* Task Selector Modal */}
            <AnimatePresence>
                {showTaskSelector && (
                    <motion.div
                        className="task-selector-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowTaskSelector(false)}
                    >
                        <motion.div
                            className="task-selector-modal"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3>Select Task to Focus On</h3>
                            <div className="task-selector-list">
                                {activeTasks.length === 0 ? (
                                    <p className="task-selector-empty">No active tasks. Add a task first!</p>
                                ) : (
                                    activeTasks.slice(0, 10).map(task => (
                                        <button
                                            key={task.id}
                                            className="task-selector-item"
                                            onClick={() => {
                                                linkTask(task);
                                                setShowTaskSelector(false);
                                            }}
                                        >
                                            <CheckCircle2 size={16} />
                                            <span>{task.title}</span>
                                            {task.effort && (
                                                <span className="task-effort">{task.effort}</span>
                                            )}
                                        </button>
                                    ))
                                )}
                            </div>
                            <button
                                className="btn btn-ghost"
                                onClick={() => setShowTaskSelector(false)}
                            >
                                Cancel
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Resume Prompt */}
            <AnimatePresence>
                {showResumePrompt && isRunning && (
                    <motion.div
                        className="resume-prompt"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                    >
                        <span>You left focus mode</span>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setShowResumePrompt(false)}
                        >
                            I'm back!
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default Pomodoro;
