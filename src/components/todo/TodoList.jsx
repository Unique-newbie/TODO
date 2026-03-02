import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Search, Plus, Filter, ListTodo, Trash2, Pin } from 'lucide-react';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import Modal from '../ui/Modal';
import './TodoList.css';

export function TodoList({
    todos,
    subtasks,
    onToggle,
    onAdd,
    onUpdate,
    onDelete,
    onTogglePin,
    onSnooze,
    onAddSubtask,
    onToggleSubtask,
    onDeleteSubtask,
    getSubtaskProgress,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    counts,
    categories,
    priorities,
    effortLevels,
    snoozeOptions,
    onClearCompleted
}) {
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingTodo, setEditingTodo] = useState(null);

    const handleAdd = (data) => {
        onAdd(data);
        setShowAddModal(false);
    };

    const handleEdit = (data) => {
        onUpdate(editingTodo.id, data);
        setEditingTodo(null);
    };

    return (
        <div className="todo-list-container">
            {/* Search and Add */}
            <div className="todo-list-header">
                <div className="search-box">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <Plus size={18} />
                    Add Task
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="todo-filters">
                <div className="tabs">
                    <button
                        className={`tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All
                        <span className="tab-count">{counts.all}</span>
                    </button>
                    <button
                        className={`tab ${filter === 'active' ? 'active' : ''}`}
                        onClick={() => setFilter('active')}
                    >
                        Active
                        <span className="tab-count">{counts.active}</span>
                    </button>
                    <button
                        className={`tab ${filter === 'completed' ? 'active' : ''}`}
                        onClick={() => setFilter('completed')}
                    >
                        Done
                        <span className="tab-count">{counts.completed}</span>
                    </button>
                </div>

                {counts.completed > 0 && (
                    <button className="btn btn-ghost btn-sm" onClick={onClearCompleted}>
                        <Trash2 size={14} />
                        Clear done
                    </button>
                )}
            </div>

            {/* Category Filter */}
            <div className="category-filters">
                <button
                    className={`category-chip ${categoryFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setCategoryFilter('all')}
                >
                    All
                </button>
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        className={`category-chip ${categoryFilter === cat.id ? 'active' : ''}`}
                        onClick={() => setCategoryFilter(cat.id)}
                        style={categoryFilter === cat.id ? { borderColor: cat.color, color: cat.color } : {}}
                    >
                        {cat.icon} {cat.name}
                    </button>
                ))}
            </div>

            {/* Pinned count */}
            {counts.pinned > 0 && (
                <div className="pinned-indicator">
                    <Pin size={14} />
                    {counts.pinned} pinned
                </div>
            )}

            {/* Todo List */}
            <div className="todo-list">
                <AnimatePresence mode="popLayout">
                    {todos.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <ListTodo />
                            </div>
                            <h3 className="empty-state-title">No tasks yet</h3>
                            <p className="empty-state-text">Add your first task to get started</p>
                            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                                <Plus size={18} />
                                Add Task
                            </button>
                        </div>
                    ) : (
                        todos.map(todo => (
                            <TodoItem
                                key={todo.id}
                                todo={todo}
                                subtasks={subtasks[todo.id] || []}
                                subtaskProgress={getSubtaskProgress(todo.id)}
                                onToggle={onToggle}
                                onEdit={(todo) => setEditingTodo(todo)}
                                onDelete={onDelete}
                                onTogglePin={onTogglePin}
                                onSnooze={onSnooze}
                                onAddSubtask={onAddSubtask}
                                onToggleSubtask={onToggleSubtask}
                                onDeleteSubtask={onDeleteSubtask}
                                categories={categories}
                                snoozeOptions={snoozeOptions}
                            />
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Add Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="New Task"
                size="lg"
            >
                <TodoForm
                    onSubmit={handleAdd}
                    onCancel={() => setShowAddModal(false)}
                    categories={categories}
                    priorities={priorities}
                    effortLevels={effortLevels}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={!!editingTodo}
                onClose={() => setEditingTodo(null)}
                title="Edit Task"
                size="lg"
            >
                {editingTodo && (
                    <TodoForm
                        onSubmit={handleEdit}
                        onCancel={() => setEditingTodo(null)}
                        initialData={editingTodo}
                        categories={categories}
                        priorities={priorities}
                        effortLevels={effortLevels}
                    />
                )}
            </Modal>
        </div>
    );
}

export default TodoList;
