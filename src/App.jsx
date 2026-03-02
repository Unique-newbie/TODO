import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { initializeSettings } from './stores/db';
import { ToastProvider, useToast } from './components/ui/Toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './components/auth/AuthPage';

import useTheme from './hooks/useTheme';
import useTodos from './hooks/useTodos';
import useHabits from './hooks/useHabits';
import usePomodoro from './hooks/usePomodoro';
import useAchievements from './hooks/useAchievements';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';

import Sidebar from './components/layout/Sidebar';
import BottomNav from './components/layout/BottomNav';
import Header from './components/layout/Header';
import Dashboard from './components/stats/Dashboard';
import TodoList from './components/todo/TodoList';
import HabitList from './components/habits/HabitList';
import Pomodoro from './components/pomodoro/Pomodoro';
import CalendarView from './components/calendar/CalendarView';
import AnalyticsPage from './components/analytics/AnalyticsPage';
import SettingsPage from './components/settings/SettingsPage';
import AchievementsPage from './components/gamification/AchievementsPage';
import AchievementPopup from './components/gamification/AchievementPopup';
import KeyboardShortcutsModal from './components/ui/KeyboardShortcutsModal';
import OnboardingTour from './components/ui/OnboardingTour';

import './index.css';

function AppContent() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const { user, loading, isGuest } = useAuth();
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  const todoHook = useTodos();
  const habitHook = useHabits();
  const pomodoroHook = usePomodoro();
  const achievementHook = useAchievements();

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewTask: () => console.log('New task shortcut triggered'),
  });

  // Initialize settings on mount
  useEffect(() => {
    initializeSettings();
  }, []);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}>
        Loading...
      </div>
    );
  }

  // If not logged in and not guest, show AuthPage
  if (!user && !isGuest) {
    return <AuthPage />;
  }

  // Handle todo completion
  const handleTodoToggle = async (id) => {
    const result = await todoHook.toggleTodo(id);
    if (result && result.completed) {
      addToast('Task completed ✓', 'success');
      achievementHook.checkAchievements('TASK_COMPLETE');
    }
  };

  // Handle todo add
  const handleTodoAdd = async (data) => {
    await todoHook.addTodo(data);
    addToast('Task added', 'success');
  };

  // Handle habit toggle
  const handleHabitToggle = async (habitId) => {
    const wasCompleted = habitHook.isHabitCompleted(habitId);
    await habitHook.toggleHabit(habitId);

    if (!wasCompleted) {
      addToast('Habit completed ✓', 'success');

      // Check if all habits are complete
      const todayHabits = habitHook.getTodayHabits();
      const allComplete = todayHabits.every(h =>
        h.id === habitId || habitHook.isHabitCompleted(h.id)
      );
      achievementHook.checkAchievements('HABIT_COMPLETE', { allComplete });

      // Check streak
      const streak = habitHook.getStreak(habitId);
      if (streak.current > 0) {
        achievementHook.checkAchievements('STREAK_UPDATE', { streak: streak.current });
      }
    }
  };

  // Handle habit value update
  const handleHabitValueUpdate = async (habitId, value) => {
    await habitHook.updateHabitValue(habitId, value);
  };

  // Handle habit skip
  const handleSkipHabit = async (habitId, reason) => {
    await habitHook.skipHabit(habitId, reason);
    addToast('Habit skipped', 'info');
  };

  // Handle habit add
  const handleHabitAdd = async (data) => {
    await habitHook.addHabit(data);
    addToast('Habit created', 'success');
    achievementHook.checkAchievements('HABIT_CREATE');
  };

  // Handle snooze
  const handleSnooze = async (id, hours) => {
    await todoHook.snoozeTodo(id, hours);
    addToast('Task snoozed', 'info');
  };

  // Handle pomodoro session complete
  const handlePomodoroComplete = () => {
    achievementHook.checkAchievements('FOCUS_COMPLETE', { duration: 25 });
  };

  return (
    <div className="app-layout">
      <Sidebar isDark={isDark} onThemeToggle={toggleTheme} />

      <main className="main-content">
        <Header isDark={isDark} onThemeToggle={toggleTheme} />

        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                todoCounts={todoHook.counts}
                habitStats={habitHook.stats}
                pomodoroSessions={pomodoroHook.sessionsCompleted}
                achievementCount={achievementHook.unlockedAchievements.length}
              />
            }
          />

          <Route
            path="/todos"
            element={
              <div className="page-container">
                <h2 className="page-title">My Tasks</h2>
                <TodoList
                  todos={todoHook.todos}
                  subtasks={todoHook.subtasks}
                  onToggle={handleTodoToggle}
                  onAdd={handleTodoAdd}
                  onUpdate={todoHook.updateTodo}
                  onDelete={todoHook.deleteTodo}
                  onTogglePin={todoHook.togglePin}
                  onSnooze={handleSnooze}
                  onAddSubtask={todoHook.addSubtask}
                  onToggleSubtask={todoHook.toggleSubtask}
                  onDeleteSubtask={todoHook.deleteSubtask}
                  getSubtaskProgress={todoHook.getSubtaskProgress}
                  filter={todoHook.filter}
                  setFilter={todoHook.setFilter}
                  categoryFilter={todoHook.categoryFilter}
                  setCategoryFilter={todoHook.setCategoryFilter}
                  searchQuery={todoHook.searchQuery}
                  setSearchQuery={todoHook.setSearchQuery}
                  counts={todoHook.counts}
                  categories={todoHook.categories}
                  priorities={todoHook.priorities}
                  effortLevels={todoHook.effortLevels}
                  snoozeOptions={todoHook.snoozeOptions}
                  onClearCompleted={todoHook.clearCompleted}
                />
              </div>
            }
          />

          <Route
            path="/habits"
            element={
              <div className="page-container">
                <h2 className="page-title">My Habits</h2>
                <HabitList
                  habits={habitHook.habits}
                  todayHabits={habitHook.getTodayHabits()}
                  isHabitCompleted={habitHook.isHabitCompleted}
                  getHabitValue={habitHook.getHabitValue}
                  getStreak={habitHook.getStreak}
                  getCompletionHistory={habitHook.getCompletionHistory}
                  onToggle={handleHabitToggle}
                  onUpdateValue={handleHabitValueUpdate}
                  onAdd={handleHabitAdd}
                  onUpdate={habitHook.updateHabit}
                  onDelete={habitHook.archiveHabit}
                  onSkip={handleSkipHabit}
                  stats={habitHook.stats}
                  categories={habitHook.categories}
                  frequencies={habitHook.frequencies}
                />
              </div>
            }
          />

          <Route
            path="/calendar"
            element={
              <div className="page-container">
                <h2 className="page-title">Calendar</h2>
                <CalendarView
                  todos={todoHook.allTodos}
                  habits={habitHook.habits}
                />
              </div>
            }
          />

          <Route
            path="/pomodoro"
            element={
              <div className="page-container page-container-center">
                <h2 className="page-title">Focus Timer</h2>
                <Pomodoro
                  {...pomodoroHook}
                  tasks={todoHook.todos}
                  onSessionComplete={handlePomodoroComplete}
                />
              </div>
            }
          />

          <Route
            path="/analytics"
            element={
              <div className="page-container">
                <h2 className="page-title">Analytics</h2>
                <AnalyticsPage
                  todoCounts={todoHook.counts}
                  habitStats={habitHook.stats}
                  pomodoroSessions={pomodoroHook.sessionsCompleted}
                />
              </div>
            }
          />

          <Route
            path="/achievements"
            element={
              <div className="page-container">
                <h2 className="page-title">Achievements</h2>
                <AchievementsPage
                  achievements={achievementHook.achievements}
                  unlockedAchievements={achievementHook.unlockedAchievements}
                  stats={achievementHook.stats}
                />
              </div>
            }
          />

          <Route
            path="/settings"
            element={
              <div className="page-container">
                <h2 className="page-title">Settings</h2>
                <SettingsPage
                  isDark={isDark}
                  onThemeToggle={toggleTheme}
                  pomodoroSettings={pomodoroHook.settings}
                  updatePomodoroSettings={pomodoroHook.updateSettings}
                />
              </div>
            }
          />
        </Routes>
      </main>

      <BottomNav />

      {/* Achievement Popup */}
      <AchievementPopup
        achievement={achievementHook.recentUnlock}
        onClose={achievementHook.clearRecentUnlock}
      />

      {/* Onboarding Tour */}
      <OnboardingTour />
    </div>
  );
}

function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
}

export default App;
