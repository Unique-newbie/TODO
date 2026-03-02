import { useState, useEffect, useCallback } from 'react';
import { db } from '../stores/db';

export function useTheme() {
    const [theme, setThemeState] = useState('dark');
    const [loading, setLoading] = useState(true);

    // Load theme from database
    useEffect(() => {
        const loadTheme = async () => {
            try {
                const savedTheme = await db.settings.get('theme');
                const themeValue = savedTheme?.value || 'dark';
                setThemeState(themeValue);
                document.documentElement.setAttribute('data-theme', themeValue);
            } catch (error) {
                console.error('Error loading theme:', error);
                document.documentElement.setAttribute('data-theme', 'dark');
            } finally {
                setLoading(false);
            }
        };

        loadTheme();
    }, []);

    // Set theme
    const setTheme = useCallback(async (newTheme) => {
        try {
            await db.settings.put({ key: 'theme', value: newTheme });
            setThemeState(newTheme);
            document.documentElement.setAttribute('data-theme', newTheme);
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    }, []);

    // Toggle theme
    const toggleTheme = useCallback(() => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }, [theme, setTheme]);

    return {
        theme,
        setTheme,
        toggleTheme,
        isDark: theme === 'dark',
        loading
    };
}

export default useTheme;
