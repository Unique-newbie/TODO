import { useState, useEffect } from 'react';
import { db, TODO_CATEGORIES, PRIORITIES, EFFORT_LEVELS, SNOOZE_OPTIONS, getTodayDate } from '../stores/db';
import { supabase } from '../services/supabase';
import { useAuth } from '../contexts/AuthContext';
import { v4 as uuidv4 } from 'uuid';

export function useTodos() {
    const { user } = useAuth();
    const [todos, setTodos] = useState([]);
    const [subtasks, setSubtasks] = useState({});
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, active, completed
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Load todos and subtasks from database
    const loadTodos = async () => {
        setLoading(true);
        try {
            const now = new Date().toISOString();
            let allTodos = [];
            let allSubtasks = [];

            if (user) {
                // Cloud Load
                const { data: cloudTodos, error: todoError } = await supabase
                    .from('todos')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (todoError) throw todoError;

                // Transform snake_case to camelCase if needed, or map fields
                // Our Supabase schema uses snake_case column names based on my SQL script...
                // Wait, my SQL script used 'is_recurring', 'snoozed_until'.
                // I need to map these to camelCase for the frontend to work without breaking everywhere.
                allTodos = cloudTodos.map(t => ({
                    ...t,
                    createdAt: t.created_at,
                    dueDate: t.due_date,
                    isRecurring: t.is_recurring,
                    recurringPattern: t.recurring_pattern,
                    snoozedUntil: t.snoozed_until,
                    completedAt: t.completed_at
                    // id, title, description, completed, priority, category, effort, tags, pinned are same (or auto-mapped if matching)
                }));

                const { data: cloudSubtasks, error: subError } = await supabase
                    .from('subtasks')
                    .select('*');

                if (subError) throw subError;

                allSubtasks = cloudSubtasks.map(s => ({
                    ...s,
                    todoId: s.todo_id,
                    createdAt: s.created_at
                }));

            } else {
                // Local Load (Dexie)
                allTodos = await db.todos.orderBy('createdAt').reverse().toArray();
                allSubtasks = await db.subtasks.toArray();
            }

            // Filter out snoozed tasks that are still hidden
            const visibleTodos = allTodos.filter(todo =>
                !todo.snoozedUntil || todo.snoozedUntil <= now
            );

            // Sort: pinned first, then by date
            visibleTodos.sort((a, b) => {
                if (a.pinned && !b.pinned) return -1;
                if (!a.pinned && b.pinned) return 1;
                return new Date(b.createdAt) - new Date(a.createdAt);
            });

            setTodos(visibleTodos);

            const subtaskMap = {};
            allSubtasks.forEach(st => {
                // Handle different ID field names (todoId vs todo_id handled above via map)
                const tId = st.todoId;
                if (!subtaskMap[tId]) {
                    subtaskMap[tId] = [];
                }
                subtaskMap[tId].push(st);
            });
            // Sort subtasks by order
            Object.keys(subtaskMap).forEach(todoId => {
                subtaskMap[todoId].sort((a, b) => a.order - b.order);
            });
            setSubtasks(subtaskMap);
        } catch (error) {
            console.error('Error loading todos:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTodos();
    }, [user]);

    // Add a new todo
    const addTodo = async (todoData) => {
        const newTodo = {
            id: uuidv4(),
            title: todoData.title,
            description: todoData.description || '',
            completed: false,
            category: todoData.category || 'other',
            priority: todoData.priority || 'medium',
            effort: todoData.effort || null,
            dueDate: todoData.dueDate || null,
            isRecurring: todoData.isRecurring || false,
            recurringPattern: todoData.recurringPattern || null,
            pinned: todoData.pinned || false,
            tags: todoData.tags || [],
            snoozedUntil: null,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        try {
            if (user) {
                // Cloud Add
                const { error } = await supabase.from('todos').insert({
                    id: newTodo.id,
                    user_id: user.id,
                    title: newTodo.title,
                    description: newTodo.description,
                    completed: newTodo.completed,
                    category: newTodo.category,
                    priority: newTodo.priority,
                    effort: newTodo.effort,
                    due_date: newTodo.dueDate,
                    is_recurring: newTodo.isRecurring,
                    recurring_pattern: newTodo.recurringPattern,
                    pinned: newTodo.pinned,
                    tags: newTodo.tags,
                    snoozed_until: newTodo.snoozedUntil,
                    created_at: newTodo.createdAt,
                    completed_at: newTodo.completedAt
                });

                if (error) throw error;

                // Add subtasks if any
                if (todoData.subtasks && todoData.subtasks.length > 0) {
                    const newSubtasks = todoData.subtasks.map((st, index) => ({
                        id: uuidv4(),
                        user_id: user.id,
                        todo_id: newTodo.id,
                        title: st.title || st,
                        completed: false,
                        order: index,
                        created_at: new Date().toISOString()
                    }));

                    const { error: subError } = await supabase.from('subtasks').insert(newSubtasks);
                    if (subError) throw subError;

                    // Transform for local state
                    const localSubtasks = newSubtasks.map(s => ({
                        ...s,
                        todoId: s.todo_id,
                        userId: s.user_id,
                        createdAt: s.created_at
                    }));
                    setSubtasks(prev => ({ ...prev, [newTodo.id]: localSubtasks }));
                }

            } else {
                // Local Add
                await db.todos.add(newTodo);

                // Add subtasks if any
                if (todoData.subtasks && todoData.subtasks.length > 0) {
                    const newSubtasks = todoData.subtasks.map((st, index) => ({
                        id: uuidv4(),
                        todoId: newTodo.id,
                        title: st.title || st,
                        completed: false,
                        order: index
                    }));
                    await db.subtasks.bulkAdd(newSubtasks);
                    setSubtasks(prev => ({ ...prev, [newTodo.id]: newSubtasks }));
                }
            }

            setTodos(prev => [newTodo, ...prev]);
            return newTodo;
        } catch (error) {
            console.error('Error adding todo:', error);
            throw error;
        }
    };

    // Toggle todo completion
    const toggleTodo = async (id) => {
        try {
            const todo = todos.find(t => t.id === id);
            if (!todo) return null;

            const updatedTodo = {
                ...todo,
                completed: !todo.completed,
                completedAt: !todo.completed ? new Date().toISOString() : null
            };

            if (user) {
                // Cloud Update
                const { error } = await supabase
                    .from('todos')
                    .update({
                        completed: updatedTodo.completed,
                        completed_at: updatedTodo.completedAt
                    })
                    .eq('id', id);

                if (error) throw error;

                // Handle Recurrence in Cloud
                if (!todo.completed && todo.isRecurring && todo.recurringPattern) {
                    const nextDueDate = calculateNextDueDate(todo.dueDate, todo.recurringPattern);
                    const newTodo = {
                        id: uuidv4(),
                        title: todo.title,
                        description: todo.description,
                        completed: false,
                        category: todo.category,
                        priority: todo.priority,
                        effort: todo.effort,
                        dueDate: nextDueDate,
                        isRecurring: true,
                        recurringPattern: todo.recurringPattern,
                        pinned: false,
                        tags: todo.tags || [],
                        snoozedUntil: null,
                        createdAt: new Date().toISOString(),
                        completedAt: null
                    };

                    const { error: createError } = await supabase.from('todos').insert({
                        id: newTodo.id,
                        user_id: user.id,
                        title: newTodo.title,
                        description: newTodo.description,
                        completed: newTodo.completed,
                        category: newTodo.category,
                        priority: newTodo.priority,
                        effort: newTodo.effort,
                        due_date: newTodo.dueDate,
                        is_recurring: newTodo.isRecurring,
                        recurring_pattern: newTodo.recurringPattern,
                        pinned: newTodo.pinned,
                        tags: newTodo.tags,
                        snoozed_until: newTodo.snoozedUntil,
                        created_at: newTodo.createdAt,
                        completed_at: newTodo.completedAt
                    });

                    if (createError) throw createError;

                    setTodos(prev => [newTodo, ...prev.map(t => t.id === id ? updatedTodo : t)]);
                } else {
                    setTodos(prev => prev.map(t => t.id === id ? updatedTodo : t));
                }

            } else {
                // Local Update
                await db.todos.put(updatedTodo);

                // If completing a recurring task, create the next occurrence
                if (!todo.completed && todo.isRecurring && todo.recurringPattern) {
                    const nextDueDate = calculateNextDueDate(todo.dueDate, todo.recurringPattern);
                    const newTodo = {
                        id: uuidv4(),
                        title: todo.title,
                        description: todo.description,
                        completed: false,
                        category: todo.category,
                        priority: todo.priority,
                        effort: todo.effort,
                        dueDate: nextDueDate,
                        isRecurring: true,
                        recurringPattern: todo.recurringPattern,
                        pinned: false,
                        tags: todo.tags || [],
                        snoozedUntil: null,
                        createdAt: new Date().toISOString(),
                        completedAt: null
                    };
                    await db.todos.add(newTodo);
                    setTodos(prev => [newTodo, ...prev.map(t => t.id === id ? updatedTodo : t)]);
                } else {
                    setTodos(prev => prev.map(t => t.id === id ? updatedTodo : t));
                }
            }

            return updatedTodo;
        } catch (error) {
            console.error('Error toggling todo:', error);
            throw error;
        }
    };

    // Helper to calculate next due date for recurring tasks
    const calculateNextDueDate = (currentDueDate, pattern) => {
        const date = currentDueDate ? new Date(currentDueDate) : new Date();

        switch (pattern) {
            case 'daily':
                date.setDate(date.getDate() + 1);
                break;
            case 'weekdays':
                // Skip weekends
                do {
                    date.setDate(date.getDate() + 1);
                } while (date.getDay() === 0 || date.getDay() === 6);
                break;
            case 'weekly':
                date.setDate(date.getDate() + 7);
                break;
            case 'biweekly':
                date.setDate(date.getDate() + 14);
                break;
            case 'monthly':
                date.setMonth(date.getMonth() + 1);
                break;
            default:
                date.setDate(date.getDate() + 1);
        }

        return date.toISOString().split('T')[0];
    };

    // Toggle pin status
    const togglePin = async (id) => {
        try {
            const todo = todos.find(t => t.id === id);
            if (!todo) return null;

            const updatedTodo = { ...todo, pinned: !todo.pinned };

            if (user) {
                const { error } = await supabase
                    .from('todos')
                    .update({ pinned: updatedTodo.pinned })
                    .eq('id', id);
                if (error) throw error;
            } else {
                await db.todos.put(updatedTodo);
            }

            // Re-sort todos
            setTodos(prev => {
                const updated = prev.map(t => t.id === id ? updatedTodo : t);
                return updated.sort((a, b) => {
                    if (a.pinned && !b.pinned) return -1;
                    if (!a.pinned && b.pinned) return 1;
                    return new Date(b.createdAt) - new Date(a.createdAt);
                });
            });
            return updatedTodo;
        } catch (error) {
            console.error('Error toggling pin:', error);
            throw error;
        }
    };

    // Snooze a task
    const snoozeTodo = async (id, hours) => {
        try {
            const todo = todos.find(t => t.id === id);
            if (!todo) return null;

            const snoozedUntil = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
            const updatedTodo = { ...todo, snoozedUntil };

            if (user) {
                const { error } = await supabase
                    .from('todos')
                    .update({ snoozed_until: snoozedUntil })
                    .eq('id', id);
                if (error) throw error;
            } else {
                await db.todos.put(updatedTodo);
            }

            // Remove from visible list
            setTodos(prev => prev.filter(t => t.id !== id));
            return updatedTodo;
        } catch (error) {
            console.error('Error snoozing todo:', error);
            throw error;
        }
    };

    // Update todo
    const updateTodo = async (id, updates) => {
        try {
            const todo = todos.find(t => t.id === id);
            if (!todo) return null;

            // Map updates to snake_case for Supabase if needed
            const snakeUpdates = {};
            if (updates.title) snakeUpdates.title = updates.title;
            if (updates.description !== undefined) snakeUpdates.description = updates.description;
            if (updates.dueDate !== undefined) snakeUpdates.due_date = updates.dueDate;
            if (updates.priority) snakeUpdates.priority = updates.priority;
            if (updates.category) snakeUpdates.category = updates.category;
            if (updates.effort !== undefined) snakeUpdates.effort = updates.effort;
            if (updates.tags) snakeUpdates.tags = updates.tags;
            // Add other fields as necessary

            const updatedTodo = { ...todo, ...updates };

            if (user) {
                const { error } = await supabase
                    .from('todos')
                    .update(snakeUpdates) // Use mapped updates
                    .eq('id', id);
                if (error) throw error;
            } else {
                await db.todos.put(updatedTodo);
            }

            setTodos(prev => prev.map(t => t.id === id ? updatedTodo : t));
            return updatedTodo;
        } catch (error) {
            console.error('Error updating todo:', error);
            throw error;
        }
    };

    // Delete todo
    const deleteTodo = async (id) => {
        try {
            if (user) {
                const { error } = await supabase.from('todos').delete().eq('id', id);
                if (error) throw error;
                // Subtasks cascade delete in Supabase
            } else {
                await db.todos.delete(id);
                // Delete associated subtasks
                await db.subtasks.where('todoId').equals(id).delete();
            }

            setTodos(prev => prev.filter(t => t.id !== id));
            setSubtasks(prev => {
                const newSubtasks = { ...prev };
                delete newSubtasks[id];
                return newSubtasks;
            });
        } catch (error) {
            console.error('Error deleting todo:', error);
            throw error;
        }
    };

    // Subtask management
    const addSubtask = async (todoId, title) => {
        try {
            const existingSubtasks = subtasks[todoId] || [];
            const newSubtask = {
                id: uuidv4(),
                todoId,
                title,
                completed: false,
                order: existingSubtasks.length
            };

            if (user) {
                const { error } = await supabase.from('subtasks').insert({
                    id: newSubtask.id,
                    user_id: user.id,
                    todo_id: todoId,
                    title: newSubtask.title,
                    completed: newSubtask.completed,
                    order: newSubtask.order
                });
                if (error) throw error;
            } else {
                await db.subtasks.add(newSubtask);
            }

            setSubtasks(prev => ({
                ...prev,
                [todoId]: [...(prev[todoId] || []), newSubtask]
            }));
            return newSubtask;
        } catch (error) {
            console.error('Error adding subtask:', error);
            throw error;
        }
    };

    const toggleSubtask = async (subtaskId, todoId) => {
        try {
            const todoSubtasks = subtasks[todoId] || [];
            const subtask = todoSubtasks.find(st => st.id === subtaskId);
            if (!subtask) return null;

            const updatedSubtask = { ...subtask, completed: !subtask.completed };

            if (user) {
                const { error } = await supabase
                    .from('subtasks')
                    .update({ completed: updatedSubtask.completed })
                    .eq('id', subtaskId);
                if (error) throw error;
            } else {
                await db.subtasks.put(updatedSubtask);
            }

            setSubtasks(prev => ({
                ...prev,
                [todoId]: prev[todoId].map(st => st.id === subtaskId ? updatedSubtask : st)
            }));
            return updatedSubtask;
        } catch (error) {
            console.error('Error toggling subtask:', error);
            throw error;
        }
    };

    const deleteSubtask = async (subtaskId, todoId) => {
        try {
            if (user) {
                const { error } = await supabase.from('subtasks').delete().eq('id', subtaskId);
                if (error) throw error;
            } else {
                await db.subtasks.delete(subtaskId);
            }

            setSubtasks(prev => ({
                ...prev,
                [todoId]: (prev[todoId] || []).filter(st => st.id !== subtaskId)
            }));
        } catch (error) {
            console.error('Error deleting subtask:', error);
            throw error;
        }
    };

    // Get subtask progress for a todo
    const getSubtaskProgress = (todoId) => {
        const todoSubtasks = subtasks[todoId] || [];
        if (todoSubtasks.length === 0) return null;
        const completed = todoSubtasks.filter(st => st.completed).length;
        return { completed, total: todoSubtasks.length, percent: Math.round((completed / todoSubtasks.length) * 100) };
    };

    // Clear completed todos
    const clearCompleted = async () => {
        try {
            const completedIds = todos.filter(t => t.completed).map(t => t.id);

            if (user) {
                const { error } = await supabase
                    .from('todos')
                    .delete()
                    .in('id', completedIds);
                if (error) throw error;
            } else {
                await db.todos.bulkDelete(completedIds);
                // Delete associated subtasks
                for (const id of completedIds) {
                    await db.subtasks.where('todoId').equals(id).delete();
                }
            }

            setTodos(prev => prev.filter(t => !t.completed));
        } catch (error) {
            console.error('Error clearing completed:', error);
            throw error;
        }
    };

    // Filter todos
    const filteredTodos = todos.filter(todo => {
        // Status filter
        if (filter === 'active' && todo.completed) return false;
        if (filter === 'completed' && !todo.completed) return false;

        // Category filter
        if (categoryFilter !== 'all' && todo.category !== categoryFilter) return false;

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesTitle = todo.title.toLowerCase().includes(query);
            const matchesDesc = todo.description && todo.description.toLowerCase().includes(query);
            const matchesTags = todo.tags && todo.tags.some(tag => tag.toLowerCase().includes(query));
            return matchesTitle || matchesDesc || matchesTags;
        }

        return true;
    });

    // Get counts
    const counts = {
        all: todos.length,
        active: todos.filter(t => !t.completed).length,
        completed: todos.filter(t => t.completed).length,
        pinned: todos.filter(t => t.pinned && !t.completed).length,
        dueToday: todos.filter(t => !t.completed && t.dueDate === getTodayDate()).length,
        overdue: todos.filter(t => !t.completed && t.dueDate && t.dueDate < getTodayDate()).length
    };

    return {
        todos: filteredTodos,
        allTodos: todos,
        subtasks,
        loading,
        filter,
        setFilter,
        categoryFilter,
        setCategoryFilter,
        searchQuery,
        setSearchQuery,
        addTodo,
        toggleTodo,
        togglePin,
        snoozeTodo,
        updateTodo,
        deleteTodo,
        addSubtask,
        toggleSubtask,
        deleteSubtask,
        getSubtaskProgress,
        clearCompleted,
        counts,
        categories: TODO_CATEGORIES,
        priorities: PRIORITIES,
        effortLevels: EFFORT_LEVELS,
        snoozeOptions: SNOOZE_OPTIONS,
        refresh: loadTodos
    };
}

export default useTodos;
