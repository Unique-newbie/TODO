import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './HabitCalendar.css';

export function HabitCalendar({ habit, completionHistory = [], onToggle }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // Get days in month
    const daysInMonth = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startPadding = firstDay.getDay();

        const days = [];

        // Add padding for days before the 1st
        for (let i = 0; i < startPadding; i++) {
            days.push({ date: null, isPadding: true });
        }

        // Add all days in month
        for (let d = 1; d <= lastDay.getDate(); d++) {
            const date = new Date(year, month, d).toISOString().split('T')[0];
            const completion = completionHistory.find(c => c.date === date);
            days.push({
                date,
                day: d,
                isPadding: false,
                completed: completion?.completed || false,
                value: completion?.value || 0,
                isToday: date === new Date().toISOString().split('T')[0],
                isFuture: date > new Date().toISOString().split('T')[0]
            });
        }

        return days;
    }, [currentMonth, completionHistory]);

    const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const goToPrevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
    };

    const goToNextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
    };

    // Calculate stats for this month
    const monthStats = useMemo(() => {
        const validDays = daysInMonth.filter(d => !d.isPadding && !d.isFuture);
        const completedDays = validDays.filter(d => d.completed).length;
        return {
            completed: completedDays,
            total: validDays.length,
            percentage: validDays.length > 0 ? Math.round((completedDays / validDays.length) * 100) : 0
        };
    }, [daysInMonth]);

    return (
        <div className="habit-calendar">
            {/* Header */}
            <div className="habit-calendar-header">
                <button className="calendar-nav-btn" onClick={goToPrevMonth}>
                    <ChevronLeft size={18} />
                </button>
                <span className="calendar-month">{monthName}</span>
                <button className="calendar-nav-btn" onClick={goToNextMonth}>
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* Stats */}
            <div className="habit-calendar-stats">
                <span className="calendar-stat-value">{monthStats.completed}</span>
                <span className="calendar-stat-label">/ {monthStats.total} days ({monthStats.percentage}%)</span>
            </div>

            {/* Day labels */}
            <div className="habit-calendar-weekdays">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="calendar-weekday">{day}</div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="habit-calendar-grid">
                {daysInMonth.map((day, index) => (
                    <motion.div
                        key={index}
                        className={`calendar-day ${day.isPadding ? 'padding' : ''} 
              ${day.completed ? 'completed' : ''} 
              ${day.isToday ? 'today' : ''} 
              ${day.isFuture ? 'future' : ''}`}
                        style={day.completed ? { backgroundColor: habit.color || 'var(--accent-success)' } : {}}
                        whileHover={!day.isPadding && !day.isFuture ? { scale: 1.1 } : {}}
                        whileTap={!day.isPadding && !day.isFuture ? { scale: 0.95 } : {}}
                    >
                        {!day.isPadding && <span>{day.day}</span>}
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

export default HabitCalendar;
