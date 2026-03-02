import { useState } from 'react';
import { X, Plus, Repeat } from 'lucide-react';
import { RECURRENCE_PATTERNS } from '../../stores/db';
import './TodoForm.css';

export function TodoForm({
    onSubmit,
    onCancel,
    initialData = null,
    categories = [],
    priorities = [],
    effortLevels = []
}) {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [category, setCategory] = useState(initialData?.category || 'other');
    const [priority, setPriority] = useState(initialData?.priority || 'medium');
    const [effort, setEffort] = useState(initialData?.effort || '');
    const [dueDate, setDueDate] = useState(initialData?.dueDate || '');
    const [isRecurring, setIsRecurring] = useState(initialData?.isRecurring || false);
    const [recurringPattern, setRecurringPattern] = useState(initialData?.recurringPattern || 'daily');
    const [tags, setTags] = useState(initialData?.tags || []);
    const [tagInput, setTagInput] = useState('');
    const [subtasks, setSubtasks] = useState(initialData?.subtasks || []);
    const [subtaskInput, setSubtaskInput] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        onSubmit({
            title: title.trim(),
            description: description.trim(),
            category,
            priority,
            effort: effort || null,
            dueDate: dueDate || null,
            isRecurring,
            recurringPattern: isRecurring ? recurringPattern : null,
            tags,
            subtasks: subtasks.map(st => ({ title: st }))
        });
    };

    const addTag = () => {
        const tag = tagInput.trim().toLowerCase();
        if (tag && !tags.includes(tag)) {
            setTags([...tags, tag]);
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove) => {
        setTags(tags.filter(t => t !== tagToRemove));
    };

    const addSubtask = () => {
        if (subtaskInput.trim()) {
            setSubtasks([...subtasks, subtaskInput.trim()]);
            setSubtaskInput('');
        }
    };

    const removeSubtask = (index) => {
        setSubtasks(subtasks.filter((_, i) => i !== index));
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            {/* Title */}
            <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                    type="text"
                    className="input"
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                />
            </div>

            {/* Description */}
            <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                    className="input textarea"
                    placeholder="Add more details..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                />
            </div>

            {/* Category & Priority */}
            <div className="form-row">
                <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                        className="input select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select
                        className="input select"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        {priorities.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Effort & Due Date */}
            <div className="form-row">
                <div className="form-group">
                    <label className="form-label">Effort Level</label>
                    <select
                        className="input select"
                        value={effort}
                        onChange={(e) => setEffort(e.target.value)}
                    >
                        <option value="">Not set</option>
                        {effortLevels.map(e => (
                            <option key={e.id} value={e.id}>{e.icon} {e.name} ({e.duration})</option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input
                        type="date"
                        className="input"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </div>
            </div>

            {/* Tags */}
            <div className="form-group">
                <label className="form-label">Tags</label>
                <div className="tags-input-wrapper">
                    {tags.map(tag => (
                        <span key={tag} className="tag-chip">
                            {tag}
                            <button type="button" onClick={() => removeTag(tag)}>
                                <X size={12} />
                            </button>
                        </span>
                    ))}
                    <input
                        type="text"
                        className="tags-input"
                        placeholder="Add tag..."
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                addTag();
                            }
                        }}
                    />
                </div>
            </div>

            {/* Subtasks */}
            <div className="form-group">
                <label className="form-label">Subtasks</label>
                <div className="subtasks-input">
                    {subtasks.map((st, index) => (
                        <div key={index} className="subtask-preview">
                            <span>{st}</span>
                            <button type="button" onClick={() => removeSubtask(index)}>
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                    <div className="subtask-add-row">
                        <input
                            type="text"
                            className="input"
                            placeholder="Add a subtask..."
                            value={subtaskInput}
                            onChange={(e) => setSubtaskInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    addSubtask();
                                }
                            }}
                        />
                        <button type="button" className="btn btn-secondary btn-sm" onClick={addSubtask}>
                            <Plus size={14} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Recurring */}
            <div className="form-group">
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={isRecurring}
                        onChange={(e) => setIsRecurring(e.target.checked)}
                    />
                    <Repeat size={14} />
                    <span>Recurring task</span>
                </label>

                {isRecurring && (
                    <select
                        className="input select recurrence-select"
                        value={recurringPattern}
                        onChange={(e) => setRecurringPattern(e.target.value)}
                    >
                        {RECURRENCE_PATTERNS.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Actions */}
            <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
                    {initialData ? 'Save Changes' : 'Add Task'}
                </button>
            </div>
        </form>
    );
}

export default TodoForm;
