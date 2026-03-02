import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, Target } from 'lucide-react';
import HabitCard from './HabitCard';
import HabitForm from './HabitForm';
import Modal from '../ui/Modal';
import './HabitList.css';

export function HabitList({
    habits,
    todayHabits,
    isHabitCompleted,
    getHabitValue,
    getStreak,
    getCompletionHistory,
    onToggle,
    onUpdateValue,
    onAdd,
    onUpdate,
    onDelete,
    onSkip,
    stats,
    categories,
    frequencies
}) {
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingHabit, setEditingHabit] = useState(null);
    const [viewMode, setViewMode] = useState('today');

    const handleAdd = (data) => {
        onAdd(data);
        setShowAddModal(false);
    };

    const handleEdit = (data) => {
        onUpdate(editingHabit.id, data);
        setEditingHabit(null);
    };

    const displayHabits = viewMode === 'today' ? todayHabits : habits;

    return (
        <div className="habit-list-container">
            {/* Header */}
            <div className="habit-list-header">
                <div className="habit-stats-simple">
                    <span className="habit-stats-number">{stats.completedToday}</span>
                    <span className="habit-stats-divider">/</span>
                    <span className="habit-stats-total">{stats.totalToday}</span>
                    <span className="habit-stats-label">completed today</span>
                </div>

                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <Plus size={18} />
                    New Habit
                </button>
            </div>

            {/* View Toggle */}
            <div className="habit-view-toggle">
                <div className="tabs">
                    <button
                        className={`tab ${viewMode === 'today' ? 'active' : ''}`}
                        onClick={() => setViewMode('today')}
                    >
                        Today
                    </button>
                    <button
                        className={`tab ${viewMode === 'all' ? 'active' : ''}`}
                        onClick={() => setViewMode('all')}
                    >
                        All
                        <span className="tab-count">{habits.length}</span>
                    </button>
                </div>
            </div>

            {/* Habit Grid */}
            <div className="habit-grid">
                <AnimatePresence mode="popLayout">
                    {displayHabits.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <Target />
                            </div>
                            <h3 className="empty-state-title">
                                {viewMode === 'today' ? 'No habits for today' : 'No habits yet'}
                            </h3>
                            <p className="empty-state-text">
                                {viewMode === 'today'
                                    ? 'All done for today!'
                                    : 'Create your first habit'}
                            </p>
                            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                                <Plus size={18} />
                                Create Habit
                            </button>
                        </div>
                    ) : (
                        displayHabits.map(habit => (
                            <HabitCard
                                key={habit.id}
                                habit={habit}
                                isCompleted={isHabitCompleted(habit.id)}
                                value={getHabitValue(habit.id)}
                                streak={getStreak(habit.id)}
                                completionHistory={getCompletionHistory(habit.id, 90)}
                                onToggle={onToggle}
                                onUpdateValue={onUpdateValue}
                                onEdit={(habit) => setEditingHabit(habit)}
                                onDelete={onDelete}
                                onSkip={onSkip}
                            />
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Add Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="New Habit"
                size="lg"
            >
                <HabitForm
                    onSubmit={handleAdd}
                    onCancel={() => setShowAddModal(false)}
                    categories={categories}
                    frequencies={frequencies}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={!!editingHabit}
                onClose={() => setEditingHabit(null)}
                title="Edit Habit"
                size="lg"
            >
                {editingHabit && (
                    <HabitForm
                        onSubmit={handleEdit}
                        onCancel={() => setEditingHabit(null)}
                        initialData={editingHabit}
                        categories={categories}
                        frequencies={frequencies}
                    />
                )}
            </Modal>
        </div>
    );
}

export default HabitList;
