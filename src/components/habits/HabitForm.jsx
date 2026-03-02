import { useState } from 'react';
import './HabitForm.css';

const ICONS = ['✓', '💧', '📚', '🏃', '🧘', '💪', '🎯', '⏰', '💊', '🎵', '✍️', '🌱'];

export function HabitForm({ onSubmit, onCancel, initialData, categories, frequencies }) {
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        description: initialData?.description || '',
        category: initialData?.category || 'health',
        frequency: initialData?.frequency || 'daily',
        targetDays: initialData?.targetDays || [0, 1, 2, 3, 4, 5, 6],
        targetValue: initialData?.targetValue || 1,
        unit: initialData?.unit || '',
        icon: initialData?.icon || '✓',
        color: initialData?.color || '#667eea'
    });

    const [isQuantityBased, setIsQuantityBased] = useState(
        initialData?.targetValue ? initialData.targetValue > 1 : false
    );

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const toggleDay = (dayIndex) => {
        setFormData(prev => ({
            ...prev,
            targetDays: prev.targetDays.includes(dayIndex)
                ? prev.targetDays.filter(d => d !== dayIndex)
                : [...prev.targetDays, dayIndex].sort()
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return;

        onSubmit({
            ...formData,
            targetValue: isQuantityBased ? Math.max(1, formData.targetValue) : 1
        });
    };

    return (
        <form className="habit-form" onSubmit={handleSubmit}>
            <div className="input-group">
                <label className="input-label">Habit Name *</label>
                <input
                    type="text"
                    className="input"
                    placeholder="e.g., Drink 8 glasses of water"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    autoFocus
                />
            </div>

            <div className="input-group">
                <label className="input-label">Icon</label>
                <div className="habit-icon-picker">
                    {ICONS.map(icon => (
                        <button
                            key={icon}
                            type="button"
                            className={`habit-icon-btn ${formData.icon === icon ? 'selected' : ''}`}
                            onClick={() => setFormData({ ...formData, icon })}
                        >
                            {icon}
                        </button>
                    ))}
                </div>
            </div>

            <div className="habit-form-row">
                <div className="input-group">
                    <label className="input-label">Category</label>
                    <select
                        className="select"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>
                                {cat.icon} {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="input-group">
                    <label className="input-label">Color</label>
                    <input
                        type="color"
                        className="input habit-color-input"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    />
                </div>
            </div>

            <div className="input-group">
                <label className="input-label">Frequency</label>
                <select
                    className="select"
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                >
                    {frequencies.map(freq => (
                        <option key={freq.id} value={freq.id}>{freq.name}</option>
                    ))}
                </select>
            </div>

            {formData.frequency === 'custom' && (
                <div className="input-group">
                    <label className="input-label">Select Days</label>
                    <div className="habit-days-picker">
                        {weekDays.map((day, index) => (
                            <button
                                key={day}
                                type="button"
                                className={`habit-day-btn ${formData.targetDays.includes(index) ? 'selected' : ''}`}
                                onClick={() => toggleDay(index)}
                            >
                                {day}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="habit-form-toggle">
                <label className="checkbox-wrapper">
                    <input
                        type="checkbox"
                        className="checkbox"
                        checked={isQuantityBased}
                        onChange={(e) => setIsQuantityBased(e.target.checked)}
                    />
                    <span>Track quantity (e.g., glasses of water, minutes)</span>
                </label>
            </div>

            {isQuantityBased && (
                <div className="habit-form-row">
                    <div className="input-group">
                        <label className="input-label">Target Amount</label>
                        <input
                            type="number"
                            className="input"
                            min="1"
                            value={formData.targetValue}
                            onChange={(e) => setFormData({ ...formData, targetValue: parseInt(e.target.value) || 1 })}
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Unit (optional)</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="e.g., glasses, minutes"
                            value={formData.unit}
                            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                        />
                    </div>
                </div>
            )}

            <div className="habit-form-actions">
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                    {initialData ? 'Update Habit' : 'Create Habit'}
                </button>
            </div>
        </form>
    );
}

export default HabitForm;
