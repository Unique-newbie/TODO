import Dexie from 'dexie';

// Initialize IndexedDB database
export const db = new Dexie('TaskflowDB');

// Version 2: Added subtasks, tags, effort, pinned, snoozedUntil, focusSessions
db.version(2).stores({
  // Todos table - enhanced with subtasks, tags, effort, pinned, snoozed
  todos: '++id, title, completed, category, priority, dueDate, createdAt, isRecurring, pinned, effort, snoozedUntil, *tags',

  // Subtasks table
  subtasks: '++id, todoId, title, completed, order',

  // Habits table - enhanced with color, icon
  habits: '++id, title, category, frequency, targetDays, createdAt, archived, color, icon',

  // Habit completions (track each day's completion)
  habitCompletions: '++id, habitId, date, value, skipReason',

  // Focus sessions history
  focusSessions: '++id, date, duration, mode, taskId, habitId, completedAt',

  // Settings
  settings: 'key, value'
});

// Migration from version 1
db.version(1).stores({
  todos: '++id, title, completed, category, priority, dueDate, createdAt, isRecurring',
  habits: '++id, title, category, frequency, targetDays, createdAt, archived',
  habitCompletions: '++id, habitId, date, value',
  userStats: '++id, date, xp, level, tasksCompleted, habitsCompleted',
  achievements: '++id, achievementId, unlockedAt',
  settings: 'key, value'
});

// Default categories
export const TODO_CATEGORIES = [
  { id: 'work', name: 'Work', icon: '💼', color: '#3b82f6' },
  { id: 'personal', name: 'Personal', icon: '🏠', color: '#8b5cf6' },
  { id: 'health', name: 'Health', icon: '❤️', color: '#ef4444' },
  { id: 'learning', name: 'Learning', icon: '📚', color: '#10b981' },
  { id: 'finance', name: 'Finance', icon: '💰', color: '#f59e0b' },
  { id: 'other', name: 'Other', icon: '📌', color: '#6b7280' }
];

export const HABIT_CATEGORIES = [
  { id: 'health', name: 'Health', icon: '🏃', color: '#10b981' },
  { id: 'productivity', name: 'Productivity', icon: '⚡', color: '#3b82f6' },
  { id: 'mindfulness', name: 'Mindfulness', icon: '🧘', color: '#8b5cf6' },
  { id: 'learning', name: 'Learning', icon: '🧠', color: '#f59e0b' },
  { id: 'social', name: 'Social', icon: '👥', color: '#ec4899' },
  { id: 'creative', name: 'Creative', icon: '🎨', color: '#06b6d4' },
  { id: 'other', name: 'Other', icon: '✨', color: '#6b7280' }
];

export const PRIORITIES = [
  { id: 'high', name: 'High', color: '#ef4444' },
  { id: 'medium', name: 'Medium', color: '#f59e0b' },
  { id: 'low', name: 'Low', color: '#10b981' }
];

export const EFFORT_LEVELS = [
  { id: 'quick', name: 'Quick', duration: '< 15 min', icon: '⚡', color: '#22c55e' },
  { id: 'medium', name: 'Medium', duration: '15-45 min', icon: '⏱️', color: '#f59e0b' },
  { id: 'deep', name: 'Deep Work', duration: '> 45 min', icon: '🧠', color: '#8b5cf6' }
];

export const FREQUENCIES = [
  { id: 'daily', name: 'Every day' },
  { id: 'weekdays', name: 'Weekdays' },
  { id: 'weekends', name: 'Weekends' },
  { id: 'weekly', name: 'Once a week' },
  { id: 'custom', name: 'Custom days' }
];

export const SNOOZE_OPTIONS = [
  { id: 'later_today', name: 'Later Today', hours: 3 },
  { id: 'tomorrow', name: 'Tomorrow', hours: 24 },
  { id: 'next_week', name: 'Next Week', hours: 168 }
];

// Pomodoro timer defaults
export const POMODORO_DEFAULTS = {
  WORK: 25,
  SHORT_BREAK: 5,
  LONG_BREAK: 15
};

// Recurrence patterns for recurring tasks
export const RECURRENCE_PATTERNS = [
  { id: 'daily', name: 'Daily', days: 1 },
  { id: 'weekly', name: 'Weekly', days: 7 },
  { id: 'biweekly', name: 'Every 2 weeks', days: 14 },
  { id: 'monthly', name: 'Monthly', days: 30 },
  { id: 'weekdays', name: 'Weekdays only', days: 1, skipWeekends: true }
];

// Helper to get today's date as YYYY-MM-DD
export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

// Initialize default settings
export const initializeSettings = async () => {
  const theme = await db.settings.get('theme');
  if (!theme) {
    await db.settings.put({ key: 'theme', value: 'dark' });
  }

  // Pomodoro settings
  const pomodoroWork = await db.settings.get('pomodoroWork');
  if (!pomodoroWork) {
    await db.settings.put({ key: 'pomodoroWork', value: POMODORO_DEFAULTS.WORK });
  }

  const pomodoroShort = await db.settings.get('pomodoroShort');
  if (!pomodoroShort) {
    await db.settings.put({ key: 'pomodoroShort', value: POMODORO_DEFAULTS.SHORT_BREAK });
  }

  const pomodoroLong = await db.settings.get('pomodoroLong');
  if (!pomodoroLong) {
    await db.settings.put({ key: 'pomodoroLong', value: POMODORO_DEFAULTS.LONG_BREAK });
  }
};

export default db;
