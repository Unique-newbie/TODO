import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
    Sun, Moon, Download, Upload, Trash2, Timer, Bell,
    Shield, Database, AlertTriangle
} from 'lucide-react';
import { db } from '../../stores/db';
import './SettingsPage.css';

export function SettingsPage({ isDark, onThemeToggle, pomodoroSettings, updatePomodoroSettings }) {
    const [exportStatus, setExportStatus] = useState('');
    const [importStatus, setImportStatus] = useState('');
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [workDuration, setWorkDuration] = useState(pomodoroSettings?.workDuration || 25);
    const [shortBreak, setShortBreak] = useState(pomodoroSettings?.shortBreak || 5);
    const [longBreak, setLongBreak] = useState(pomodoroSettings?.longBreak || 15);
    const fileInputRef = useRef(null);

    // Export all data to JSON
    const handleExport = async () => {
        try {
            setExportStatus('exporting');

            const data = {
                version: 1,
                exportedAt: new Date().toISOString(),
                todos: await db.todos.toArray(),
                subtasks: await db.subtasks.toArray(),
                habits: await db.habits.toArray(),
                habitCompletions: await db.habitCompletions.toArray(),
                focusSessions: await db.focusSessions?.toArray() || [],
                settings: await db.settings.toArray()
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            setExportStatus('success');
            setTimeout(() => setExportStatus(''), 3000);
        } catch (error) {
            console.error('Export error:', error);
            setExportStatus('error');
        }
    };

    // Import data from JSON
    const handleImport = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            setImportStatus('importing');
            const text = await file.text();
            const data = JSON.parse(text);

            if (!data.version || !data.todos) {
                throw new Error('Invalid backup file');
            }

            // Clear existing data
            await db.todos.clear();
            await db.subtasks.clear();
            await db.habits.clear();
            await db.habitCompletions.clear();
            if (db.focusSessions) await db.focusSessions.clear();

            // Import new data
            if (data.todos?.length) await db.todos.bulkAdd(data.todos);
            if (data.subtasks?.length) await db.subtasks.bulkAdd(data.subtasks);
            if (data.habits?.length) await db.habits.bulkAdd(data.habits);
            if (data.habitCompletions?.length) await db.habitCompletions.bulkAdd(data.habitCompletions);
            if (data.focusSessions?.length && db.focusSessions) await db.focusSessions.bulkAdd(data.focusSessions);
            if (data.settings?.length) {
                for (const setting of data.settings) {
                    await db.settings.put(setting);
                }
            }

            setImportStatus('success');
            setTimeout(() => {
                setImportStatus('');
                window.location.reload(); // Reload to refresh all data
            }, 2000);
        } catch (error) {
            console.error('Import error:', error);
            setImportStatus('error');
        }

        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Clear all data
    const handleClearData = async () => {
        try {
            await db.todos.clear();
            await db.subtasks.clear();
            await db.habits.clear();
            await db.habitCompletions.clear();
            if (db.focusSessions) await db.focusSessions.clear();
            await db.settings.clear();

            setShowClearConfirm(false);
            window.location.reload();
        } catch (error) {
            console.error('Clear data error:', error);
        }
    };

    // Save Pomodoro settings
    const handleSavePomodoroSettings = async () => {
        const settings = {
            workDuration: parseInt(workDuration) || 25,
            shortBreak: parseInt(shortBreak) || 5,
            longBreak: parseInt(longBreak) || 15
        };
        await db.settings.put({ key: 'pomodoroSettings', value: settings });
        if (updatePomodoroSettings) {
            updatePomodoroSettings(settings);
        }
    };

    return (
        <div className="settings-page">
            {/* Appearance */}
            <motion.div
                className="settings-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h3 className="settings-section-title">
                    <Sun size={18} />
                    Appearance
                </h3>
                <div className="settings-card">
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Theme</h4>
                            <p className="settings-description">Switch between dark and light mode</p>
                        </div>
                        <button className="btn btn-secondary" onClick={onThemeToggle}>
                            {isDark ? <Sun size={16} /> : <Moon size={16} />}
                            {isDark ? 'Light' : 'Dark'}
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Pomodoro Settings */}
            <motion.div
                className="settings-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <h3 className="settings-section-title">
                    <Timer size={18} />
                    Focus Timer
                </h3>
                <div className="settings-card">
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Work Duration</h4>
                            <p className="settings-description">Minutes per work session</p>
                        </div>
                        <input
                            type="number"
                            className="settings-input"
                            value={workDuration}
                            onChange={(e) => setWorkDuration(e.target.value)}
                            min="1"
                            max="120"
                        />
                    </div>
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Short Break</h4>
                            <p className="settings-description">Minutes between sessions</p>
                        </div>
                        <input
                            type="number"
                            className="settings-input"
                            value={shortBreak}
                            onChange={(e) => setShortBreak(e.target.value)}
                            min="1"
                            max="30"
                        />
                    </div>
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Long Break</h4>
                            <p className="settings-description">After 4 work sessions</p>
                        </div>
                        <input
                            type="number"
                            className="settings-input"
                            value={longBreak}
                            onChange={(e) => setLongBreak(e.target.value)}
                            min="1"
                            max="60"
                        />
                    </div>
                    <div className="settings-row">
                        <div className="settings-info" />
                        <button className="btn btn-primary" onClick={handleSavePomodoroSettings}>
                            Save Timer Settings
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Notifications */}
            <motion.div
                className="settings-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
            >
                <h3 className="settings-section-title">
                    <Bell size={18} />
                    Notifications
                </h3>
                <div className="settings-card">
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Push Notifications</h4>
                            <p className="settings-description">Receive reminders for tasks and habits</p>
                        </div>
                        <button
                            className="btn btn-secondary"
                            onClick={() => {
                                if ('Notification' in window) {
                                    Notification.requestPermission();
                                }
                            }}
                        >
                            {typeof Notification !== 'undefined' && Notification.permission === 'granted'
                                ? '✓ Enabled'
                                : 'Enable'}
                        </button>
                    </div>
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Daily Reminder</h4>
                            <p className="settings-description">Get reminded to check your tasks</p>
                        </div>
                        <input
                            type="time"
                            className="settings-input"
                            defaultValue="09:00"
                            style={{ width: '100px' }}
                        />
                    </div>
                </div>
            </motion.div>

            {/* Data Management */}
            <motion.div
                className="settings-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <h3 className="settings-section-title">
                    <Database size={18} />
                    Data Management
                </h3>
                <div className="settings-card">
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Export Data</h4>
                            <p className="settings-description">Download all your data as JSON</p>
                        </div>
                        <button
                            className="btn btn-secondary"
                            onClick={handleExport}
                            disabled={exportStatus === 'exporting'}
                        >
                            <Download size={16} />
                            {exportStatus === 'exporting' ? 'Exporting...' :
                                exportStatus === 'success' ? 'Downloaded!' : 'Export'}
                        </button>
                    </div>
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Import Data</h4>
                            <p className="settings-description">Restore from a backup file</p>
                        </div>
                        <label className="btn btn-secondary">
                            <Upload size={16} />
                            {importStatus === 'importing' ? 'Importing...' :
                                importStatus === 'success' ? 'Done!' : 'Import'}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json"
                                onChange={handleImport}
                                style={{ display: 'none' }}
                            />
                        </label>
                    </div>
                    <div className="settings-row settings-row-danger">
                        <div className="settings-info">
                            <h4 className="settings-label">Clear All Data</h4>
                            <p className="settings-description">Permanently delete everything</p>
                        </div>
                        {!showClearConfirm ? (
                            <button
                                className="btn btn-danger"
                                onClick={() => setShowClearConfirm(true)}
                            >
                                <Trash2 size={16} />
                                Clear Data
                            </button>
                        ) : (
                            <div className="confirm-buttons">
                                <button
                                    className="btn btn-danger"
                                    onClick={handleClearData}
                                >
                                    Confirm Delete
                                </button>
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => setShowClearConfirm(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* About */}
            <motion.div
                className="settings-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <h3 className="settings-section-title">
                    <Shield size={18} />
                    About
                </h3>
                <div className="settings-card">
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Taskflow</h4>
                            <p className="settings-description">Version 1.0 • Built with React + Vite</p>
                        </div>
                    </div>
                    <div className="settings-row">
                        <div className="settings-info">
                            <h4 className="settings-label">Data Storage</h4>
                            <p className="settings-description">All data stored locally in IndexedDB</p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default SettingsPage;
