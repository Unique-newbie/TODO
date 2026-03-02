import { useState, useEffect, useCallback } from 'react';
import { db } from '../stores/db';

export function useNotifications() {
    const [permission, setPermission] = useState('default');
    const [isSupported, setIsSupported] = useState(false);
    const [settings, setSettings] = useState({
        enabled: false,
        dailyReminder: true,
        reminderTime: '09:00',
        habitReminders: true
    });

    // Check if notifications are supported
    useEffect(() => {
        const supported = 'Notification' in window && 'serviceWorker' in navigator;
        setIsSupported(supported);

        if (supported) {
            setPermission(Notification.permission);
        }

        // Load saved settings
        const loadSettings = async () => {
            const saved = await db.settings.get('notificationSettings');
            if (saved) {
                setSettings(saved.value);
            }
        };
        loadSettings();
    }, []);

    // Request notification permission
    const requestPermission = useCallback(async () => {
        if (!isSupported) return false;

        try {
            const result = await Notification.requestPermission();
            setPermission(result);
            return result === 'granted';
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return false;
        }
    }, [isSupported]);

    // Save settings
    const saveSettings = useCallback(async (newSettings) => {
        const updated = { ...settings, ...newSettings };
        await db.settings.put({ key: 'notificationSettings', value: updated });
        setSettings(updated);
    }, [settings]);

    // Send a local notification
    const sendNotification = useCallback((title, options = {}) => {
        if (permission !== 'granted') return;

        const defaultOptions = {
            icon: '/icon-192.png',
            badge: '/icon-192.png',
            vibrate: [100, 50, 100],
            ...options
        };

        // Use service worker if available
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then((registration) => {
                registration.showNotification(title, defaultOptions);
            });
        } else {
            // Fallback to regular notification
            new Notification(title, defaultOptions);
        }
    }, [permission]);

    // Schedule daily reminder
    const scheduleDailyReminder = useCallback(() => {
        if (!settings.dailyReminder || permission !== 'granted') return;

        const [hours, minutes] = settings.reminderTime.split(':').map(Number);
        const now = new Date();
        const reminderTime = new Date();
        reminderTime.setHours(hours, minutes, 0, 0);

        // If time has passed today, schedule for tomorrow
        if (reminderTime <= now) {
            reminderTime.setDate(reminderTime.getDate() + 1);
        }

        const delay = reminderTime.getTime() - now.getTime();

        setTimeout(() => {
            sendNotification('⏰ Daily Check-in', {
                body: 'Time to review your tasks and habits!',
                tag: 'daily-reminder'
            });
            // Reschedule for next day
            scheduleDailyReminder();
        }, delay);

        console.log(`Daily reminder scheduled for ${reminderTime.toLocaleString()}`);
    }, [settings, permission, sendNotification]);

    // Send habit reminder
    const sendHabitReminder = useCallback((habitTitle) => {
        if (!settings.habitReminders || permission !== 'granted') return;

        sendNotification('🎯 Habit Reminder', {
            body: `Don't forget: ${habitTitle}`,
            tag: `habit-${habitTitle}`
        });
    }, [settings, permission, sendNotification]);

    // Send task due reminder
    const sendTaskDueReminder = useCallback((taskTitle) => {
        sendNotification('📋 Task Due Today', {
            body: taskTitle,
            tag: `task-${taskTitle}`
        });
    }, [sendNotification]);

    return {
        permission,
        isSupported,
        settings,
        requestPermission,
        saveSettings,
        sendNotification,
        scheduleDailyReminder,
        sendHabitReminder,
        sendTaskDueReminder
    };
}

export default useNotifications;
