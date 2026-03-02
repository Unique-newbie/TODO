import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Tag, RotateCcw, Pencil, Trash2, ChevronDown,
    Pin, Clock, Plus, Check, X, Zap, Brain, Timer
} from 'lucide-react';
import './TodoItem.css';

const EFFORT_ICONS = {
    quick: Zap,
    medium: Timer,
    deep: Brain
};

export function TodoItem({
    todo,
    subtasks = [],
    subtaskProgress,
    onToggle,
    onEdit,
    onDelete,
    onTogglePin,
    onSnooze,
    onAddSubtask,
    onToggleSubtask,
    onDeleteSubtask,
    categories,
    snoozeOptions = []
}) {
    const [expanded, setExpanded] = useState(false);
    const [showSnoozeMenu, setShowSnoozeMenu] = useState(false);
    const [newSubtask, setNewSubtask] = useState('');
    const [showSubtaskInput, setShowSubtaskInput] = useState(false);

    const category = categories?.find(c => c.id === todo.category);
    const isOverdue = todo.dueDate && !todo.completed && todo.dueDate < new Date().toISOString().split('T')[0];
    const EffortIcon = todo.effort ? EFFORT_ICONS[todo.effort] : null;

    const handleAddSubtask = () => {
        if (newSubtask.trim()) {
            onAddSubtask(todo.id, newSubtask.trim());
            setNewSubtask('');
            setShowSubtaskInput(false);
        }
    };

    const formatDueDate = (date) => {
        const today = new Date().toISOString().split('T')[0];
        const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
        if (date === today) return 'Today';
        if (date === tomorrow) return 'Tomorrow';
        return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <motion.div
            className={`todo-item ${todo.completed ? 'completed' : ''} ${todo.pinned ? 'pinned' : ''}`}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
            <div className="todo-item-main">
                {/* Checkbox */}
                <button
                    className={`todo-checkbox ${todo.completed ? 'checked' : ''}`}
                    onClick={() => onToggle(todo.id)}
                >
                    {todo.completed && <Check size={14} />}
                </button>

                {/* Content */}
                <div className="todo-content" onClick={() => setExpanded(!expanded)}>
                    <div className="todo-title-row">
                        {todo.pinned && <Pin size={14} className="todo-pin-icon" />}
                        <span className={`todo-title ${todo.completed ? 'completed' : ''}`}>
                            {todo.title}
                        </span>
                    </div>

                    {/* Meta info */}
                    <div className="todo-meta">
                        {category && (
                            <span className="todo-category" style={{ color: category.color }}>
                                {category.icon} {category.name}
                            </span>
                        )}

                        {todo.effort && EffortIcon && (
                            <span className={`todo-effort todo-effort-${todo.effort}`}>
                                <EffortIcon size={12} />
                                {todo.effort}
                            </span>
                        )}

                        {todo.dueDate && (
                            <span className={`todo-due ${isOverdue ? 'overdue' : ''}`}>
                                <Calendar size={12} />
                                {formatDueDate(todo.dueDate)}
                            </span>
                        )}

                        {todo.isRecurring && (
                            <span className="todo-recurring">
                                <RotateCcw size={12} />
                            </span>
                        )}

                        {subtaskProgress && (
                            <span className="todo-subtask-count">
                                {subtaskProgress.completed}/{subtaskProgress.total}
                            </span>
                        )}
                    </div>

                    {/* Tags */}
                    {todo.tags && todo.tags.length > 0 && (
                        <div className="todo-tags">
                            {todo.tags.map(tag => (
                                <span key={tag} className="todo-tag">
                                    <Tag size={10} />
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="todo-actions">
                    <button
                        className={`btn btn-ghost btn-icon btn-sm ${todo.pinned ? 'active' : ''}`}
                        onClick={() => onTogglePin(todo.id)}
                        title={todo.pinned ? 'Unpin' : 'Pin'}
                    >
                        <Pin size={14} />
                    </button>

                    <div className="snooze-wrapper">
                        <button
                            className="btn btn-ghost btn-icon btn-sm"
                            onClick={() => setShowSnoozeMenu(!showSnoozeMenu)}
                            title="Snooze"
                        >
                            <Clock size={14} />
                        </button>

                        <AnimatePresence>
                            {showSnoozeMenu && (
                                <motion.div
                                    className="snooze-menu"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                >
                                    {snoozeOptions.map(option => (
                                        <button
                                            key={option.id}
                                            className="snooze-option"
                                            onClick={() => {
                                                onSnooze(todo.id, option.hours);
                                                setShowSnoozeMenu(false);
                                            }}
                                        >
                                            {option.name}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => onEdit(todo)}
                        title="Edit"
                    >
                        <Pencil size={14} />
                    </button>
                    <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => onDelete(todo.id)}
                        title="Delete"
                    >
                        <Trash2 size={14} />
                    </button>

                    {(todo.description || subtasks.length > 0) && (
                        <button
                            className={`btn btn-ghost btn-icon btn-sm expand-btn ${expanded ? 'expanded' : ''}`}
                            onClick={() => setExpanded(!expanded)}
                        >
                            <ChevronDown size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Expanded content */}
            <AnimatePresence>
                {expanded && (
                    <motion.div
                        className="todo-expanded"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                    >
                        {todo.description && (
                            <p className="todo-description">{todo.description}</p>
                        )}

                        {/* Subtasks */}
                        <div className="todo-subtasks">
                            {subtasks.map(subtask => (
                                <div key={subtask.id} className={`subtask ${subtask.completed ? 'completed' : ''}`}>
                                    <button
                                        className={`subtask-checkbox ${subtask.completed ? 'checked' : ''}`}
                                        onClick={() => onToggleSubtask(subtask.id, todo.id)}
                                    >
                                        {subtask.completed && <Check size={10} />}
                                    </button>
                                    <span className="subtask-title">{subtask.title}</span>
                                    <button
                                        className="subtask-delete"
                                        onClick={() => onDeleteSubtask(subtask.id, todo.id)}
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}

                            {/* Add subtask */}
                            {showSubtaskInput ? (
                                <div className="subtask-input-row">
                                    <input
                                        type="text"
                                        className="subtask-input"
                                        placeholder="Add subtask..."
                                        value={newSubtask}
                                        onChange={(e) => setNewSubtask(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                                        autoFocus
                                    />
                                    <button className="btn btn-sm btn-primary" onClick={handleAddSubtask}>
                                        <Check size={12} />
                                    </button>
                                    <button className="btn btn-sm btn-ghost" onClick={() => setShowSubtaskInput(false)}>
                                        <X size={12} />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    className="add-subtask-btn"
                                    onClick={() => setShowSubtaskInput(true)}
                                >
                                    <Plus size={14} />
                                    Add subtask
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default TodoItem;
