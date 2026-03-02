import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Minus, Plus, Check, Timer, X, Calendar } from 'lucide-react';
import HabitCalendar from './HabitCalendar';
import './HabitCard.css';

const SKIP_REASONS = [
    { id: 'busy', label: 'Too busy' },
    { id: 'sick', label: 'Sick' },
    { id: 'forgot', label: 'Forgot' },
    { id: 'rest', label: 'Rest day' },
    { id: 'other', label: 'Other' }
];

export function HabitCard({
    habit,
    isCompleted,
    value,
    streak,
    onToggle,
    onUpdateValue,
    onEdit,
    onDelete,
    onSkip,
    completionHistory = []
}) {
    const navigate = useNavigate();
    const [showCalendar, setShowCalendar] = useState(false);
    const [showSkipMenu, setShowSkipMenu] = useState(false);

    const progressPercent = habit.targetValue > 1
        ? Math.min((value / habit.targetValue) * 100, 100)
        : isCompleted ? 100 : 0;

    const handleStartFocus = () => {
        // Navigate to pomodoro with habit context
        navigate('/pomodoro', { state: { habitId: habit.id, habitTitle: habit.title } });
    };

    const handleSkip = (reason) => {
        if (onSkip) {
            onSkip(habit.id, reason);
        }
        setShowSkipMenu(false);
    };

    return (
        <motion.div
            className={`habit-card ${isCompleted ? 'completed' : ''}`}
            style={{ '--habit-color': habit.color }}
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            whileHover={{ y: -2 }}
            transition={{ type: 'spring', duration: 0.3 }}
        >
            <div className="habit-card-header">
                <div className="habit-card-icon" style={{ background: `${habit.color}20` }}>
                    <span style={{ color: habit.color }}>{habit.icon || '✓'}</span>
                </div>
                <div className="habit-card-info">
                    <h4 className="habit-card-title">{habit.title}</h4>
                    {habit.unit && (
                        <span className="habit-card-target">
                            {value}/{habit.targetValue} {habit.unit}
                        </span>
                    )}
                </div>
                <div className="habit-card-actions">
                    <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => setShowCalendar(!showCalendar)}
                        title="Calendar"
                    >
                        <Calendar size={14} />
                    </button>
                    <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => onEdit(habit)}
                        title="Edit"
                    >
                        <Pencil size={14} />
                    </button>
                    <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => onDelete(habit.id)}
                        title="Delete"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>

            {/* Progress bar for quantity habits */}
            {habit.targetValue > 1 && (
                <div className="habit-card-progress">
                    <div className="habit-card-progress-track">
                        <motion.div
                            className="habit-card-progress-fill"
                            style={{ background: habit.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Mini history dots */}
            <div className="habit-card-history">
                {completionHistory.slice(0, 7).map((day) => (
                    <div
                        key={day.date}
                        className={`habit-history-dot ${day.completed ? 'completed' : ''}`}
                        style={day.completed ? { background: habit.color } : undefined}
                        title={day.date}
                    />
                ))}
            </div>

            <div className="habit-card-footer">
                {/* Streak indicator */}
                <div className="habit-streak-info">
                    {streak.current > 0 && (
                        <span className="habit-streak-text">🔥 {streak.current} day streak</span>
                    )}
                </div>

                <div className="habit-card-controls">
                    {/* Start Focus button */}
                    <button
                        className="habit-focus-btn"
                        onClick={handleStartFocus}
                        title="Start Focus Session"
                    >
                        <Timer size={14} />
                    </button>

                    {habit.targetValue > 1 ? (
                        <div className="habit-card-quantity-controls">
                            <button
                                className="quantity-btn"
                                onClick={() => onUpdateValue(habit.id, Math.max(0, value - 1))}
                                disabled={value === 0}
                            >
                                <Minus size={14} />
                            </button>
                            <span className="habit-value">{value}</span>
                            <button
                                className="quantity-btn"
                                onClick={() => onUpdateValue(habit.id, value + 1)}
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    ) : (
                        <div className="habit-completion-btns">
                            {!isCompleted && (
                                <div className="skip-wrapper">
                                    <button
                                        className="habit-skip-btn"
                                        onClick={() => setShowSkipMenu(!showSkipMenu)}
                                        title="Skip today"
                                    >
                                        <X size={14} />
                                    </button>

                                    <AnimatePresence>
                                        {showSkipMenu && (
                                            <motion.div
                                                className="skip-menu"
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                            >
                                                <div className="skip-menu-title">Why are you skipping?</div>
                                                {SKIP_REASONS.map(reason => (
                                                    <button
                                                        key={reason.id}
                                                        className="skip-option"
                                                        onClick={() => handleSkip(reason.id)}
                                                    >
                                                        {reason.label}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            <button
                                className={`habit-check-btn ${isCompleted ? 'checked' : ''}`}
                                onClick={() => onToggle(habit.id)}
                            >
                                {isCompleted ? (
                                    <>
                                        <Check size={16} />
                                        Done
                                    </>
                                ) : (
                                    'Mark Done'
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Calendar view */}
            <AnimatePresence>
                {showCalendar && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="habit-calendar-wrapper"
                    >
                        <HabitCalendar
                            habit={habit}
                            completionHistory={completionHistory}
                            onToggle={onToggle}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default HabitCard;
