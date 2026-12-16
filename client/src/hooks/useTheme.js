import { useEffect, useState } from 'react';

const THEME_KEY = 'blogsphere_theme';

export function useTheme() {
  let [theme, setTheme] = useState(function () {
    return localStorage.getItem(THEME_KEY) || 'light';
  });

  useEffect(function () {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    if (theme === 'dark') {
      setTheme('light');
    } else {
      setTheme('dark');
    }
  }

  return { theme: theme, toggleTheme: toggleTheme };
}
