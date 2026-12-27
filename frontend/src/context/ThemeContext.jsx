import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext({
  theme: 'system',
  resolvedTheme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  // Stored preference: 'light' | 'dark' | 'system'
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem('careermatch_theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
    return 'system';
  });

  // Calculate resolved theme based on current setting
  const getSystemTheme = () => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  };

  const [resolvedTheme, setResolvedTheme] = useState(() => {
    if (theme === 'system') return getSystemTheme();
    return theme;
  });

  // Handle setting theme and syncing DOM
  const setTheme = (newTheme) => {
    if (newTheme === 'light' || newTheme === 'dark' || newTheme === 'system') {
      setThemeState(newTheme);
      localStorage.setItem('careermatch_theme', newTheme);
    }
  };

  // Toggle between light and dark
  const toggleTheme = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  // Sync with DOM and system media query changes
  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (targetTheme) => {
      if (targetTheme === 'dark') {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
      } else {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      }
    };

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const currentResolved = mediaQuery.matches ? 'dark' : 'light';
      setResolvedTheme(currentResolved);
      applyTheme(currentResolved);

      const handleChange = (e) => {
        const updated = e.matches ? 'dark' : 'light';
        setResolvedTheme(updated);
        applyTheme(updated);
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      setResolvedTheme(theme);
      applyTheme(theme);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
