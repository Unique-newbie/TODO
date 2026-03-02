import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    ChevronLeft, ChevronRight, Calendar as CalendarIcon,
    List, Grid3X3, Check, Clock
} from 'lucide-react';
import './CalendarView.css';

export function CalendarView({ todos = [], habits = [], onTaskClick }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('month'); // day, week, month

    // Get today's date string
    const today = new Date().toISOString().split('T')[0];

    // Navigation
    const goToPrev = () => {
        const newDate = new Date(currentDate);
        if (viewMode === 'month') newDate.setMonth(newDate.getMonth() - 1);
        else if (viewMode === 'week') newDate.setDate(newDate.getDate() - 7);
        else newDate.setDate(newDate.getDate() - 1);
        setCurrentDate(newDate);
    };

    const goToNext = () => {
        const newDate = new Date(currentDate);
        if (viewMode === 'month') newDate.setMonth(newDate.getMonth() + 1);
        else if (viewMode === 'week') newDate.setDate(newDate.getDate() + 7);
        else newDate.setDate(newDate.getDate() + 1);
        setCurrentDate(newDate);
    };

    const goToToday = () => setCurrentDate(new Date());

    // Generate calendar data based on view mode
    const calendarData = useMemo(() => {
        if (viewMode === 'month') {
            return generateMonthData(currentDate, todos);
        } else if (viewMode === 'week') {
            return generateWeekData(currentDate, todos);
        } else {
            return generateDayData(currentDate, todos);
        }
    }, [currentDate, viewMode, todos]);

    // Header title
    const headerTitle = useMemo(() => {
        if (viewMode === 'month') {
            return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        } else if (viewMode === 'week') {
            const startOfWeek = new Date(currentDate);
            startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            return `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
        } else {
            return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        }
    }, [currentDate, viewMode]);

    return (
        <div className="calendar-view">
            {/* Header */}
            <div className="calendar-header">
                <div className="calendar-header-left">
                    <button className="btn btn-ghost btn-sm" onClick={goToPrev}>
                        <ChevronLeft size={18} />
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={goToNext}>
                        <ChevronRight size={18} />
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={goToToday}>
                        Today
                    </button>
                    <h3 className="calendar-title">{headerTitle}</h3>
                </div>

                <div className="calendar-view-toggle">
                    <button
                        className={`view-btn ${viewMode === 'day' ? 'active' : ''}`}
                        onClick={() => setViewMode('day')}
                    >
                        <List size={16} />
                        Day
                    </button>
                    <button
                        className={`view-btn ${viewMode === 'week' ? 'active' : ''}`}
                        onClick={() => setViewMode('week')}
                    >
                        <Grid3X3 size={16} />
                        Week
                    </button>
                    <button
                        className={`view-btn ${viewMode === 'month' ? 'active' : ''}`}
                        onClick={() => setViewMode('month')}
                    >
                        <CalendarIcon size={16} />
                        Month
                    </button>
                </div>
            </div>

            {/* Calendar Content */}
            <AnimatePresence mode="wait">
                {viewMode === 'month' && (
                    <motion.div
                        key="month"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <MonthView data={calendarData} today={today} onTaskClick={onTaskClick} />
                    </motion.div>
                )}
                {viewMode === 'week' && (
                    <motion.div
                        key="week"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <WeekView data={calendarData} today={today} onTaskClick={onTaskClick} />
                    </motion.div>
                )}
                {viewMode === 'day' && (
                    <motion.div
                        key="day"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <DayView data={calendarData} onTaskClick={onTaskClick} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Month View Component
function MonthView({ data, today, onTaskClick }) {
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="month-view">
            <div className="month-weekdays">
                {weekdays.map(day => (
                    <div key={day} className="month-weekday">{day}</div>
                ))}
            </div>
            <div className="month-grid">
                {data.map((day, index) => (
                    <div
                        key={index}
                        className={`month-day ${day.isPadding ? 'padding' : ''} ${day.date === today ? 'today' : ''}`}
                    >
                        {!day.isPadding && (
                            <>
                                <span className="month-day-number">{day.day}</span>
                                {day.tasks.length > 0 && (
                                    <div className="month-day-dots">
                                        {day.tasks.slice(0, 3).map(task => (
                                            <div
                                                key={task.id}
                                                className={`month-task-dot ${task.completed ? 'completed' : ''}`}
                                                title={task.title}
                                                onClick={() => onTaskClick?.(task)}
                                            />
                                        ))}
                                        {day.tasks.length > 3 && (
                                            <span className="month-more">+{day.tasks.length - 3}</span>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

// Week View Component
function WeekView({ data, today, onTaskClick }) {
    return (
        <div className="week-view">
            {data.map((day) => (
                <div
                    key={day.date}
                    className={`week-day ${day.date === today ? 'today' : ''}`}
                >
                    <div className="week-day-header">
                        <span className="week-day-name">{day.dayName}</span>
                        <span className="week-day-number">{day.day}</span>
                    </div>
                    <div className="week-day-tasks">
                        {day.tasks.length === 0 ? (
                            <div className="week-day-empty">No tasks</div>
                        ) : (
                            day.tasks.map(task => (
                                <div
                                    key={task.id}
                                    className={`week-task ${task.completed ? 'completed' : ''} priority-${task.priority}`}
                                    onClick={() => onTaskClick?.(task)}
                                >
                                    <div className="week-task-check">
                                        {task.completed && <Check size={12} />}
                                    </div>
                                    <span className="week-task-title">{task.title}</span>
                                    {task.effort && (
                                        <span className={`week-task-effort effort-${task.effort}`}>
                                            {task.effort === 'quick' ? '⚡' : task.effort === 'medium' ? '⏱️' : '🧠'}
                                        </span>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

// Day View Component
function DayView({ data, onTaskClick }) {
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
        <div className="day-view">
            <div className="day-header">
                <h4>{data.dateFormatted}</h4>
                <span className="day-task-count">{data.tasks.length} tasks</span>
            </div>

            {/* Task list for the day */}
            <div className="day-tasks">
                {data.tasks.length === 0 ? (
                    <div className="day-empty">
                        <CalendarIcon size={32} />
                        <p>No tasks scheduled for this day</p>
                        <Link to="/todos" className="btn btn-primary btn-sm">Add Task</Link>
                    </div>
                ) : (
                    data.tasks.map(task => (
                        <div
                            key={task.id}
                            className={`day-task ${task.completed ? 'completed' : ''}`}
                            onClick={() => onTaskClick?.(task)}
                        >
                            <div className={`day-task-priority priority-${task.priority}`} />
                            <div className="day-task-content">
                                <div className="day-task-title">{task.title}</div>
                                {task.description && (
                                    <div className="day-task-desc">{task.description}</div>
                                )}
                            </div>
                            <div className="day-task-meta">
                                {task.effort && (
                                    <span className={`day-task-effort effort-${task.effort}`}>
                                        {task.effort === 'quick' ? 'Quick' : task.effort === 'medium' ? 'Medium' : 'Deep'}
                                    </span>
                                )}
                                {task.completed && <Check size={16} className="day-task-check" />}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// Helper functions to generate calendar data
function generateMonthData(currentDate, todos) {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPadding = firstDay.getDay();

    const days = [];

    // Padding days
    for (let i = 0; i < startPadding; i++) {
        days.push({ isPadding: true });
    }

    // Actual days
    for (let d = 1; d <= lastDay.getDate(); d++) {
        const date = new Date(year, month, d).toISOString().split('T')[0];
        const dayTasks = todos.filter(t => t.dueDate === date);
        days.push({
            date,
            day: d,
            isPadding: false,
            tasks: dayTasks
        });
    }

    return days;
}

function generateWeekData(currentDate, todos) {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const dayTasks = todos.filter(t => t.dueDate === dateStr);
        days.push({
            date: dateStr,
            day: date.getDate(),
            dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
            tasks: dayTasks
        });
    }

    return days;
}

function generateDayData(currentDate, todos) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayTasks = todos.filter(t => t.dueDate === dateStr);

    return {
        date: dateStr,
        dateFormatted: currentDate.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric'
        }),
        tasks: dayTasks
    };
}

export default CalendarView;
