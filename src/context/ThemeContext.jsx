import React, { createContext, useContext, useEffect, useState } from 'react';

/**
 * DAAKYI Theme Context System
 * 
 * Features Phase 3 enhancements:
 * - Theme toggle architecture for future dark/light modes
 * - System preference detection
 * - Persistent theme storage
 * - Smooth theme transitions
 * - CSS variable management
 * - Accessibility considerations
 */

const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
  systemTheme: 'light'
});

// Theme definitions
const themes = {
  light: {
    // DAAKYI Light Theme (Current Implementation)
    '--daakyi-primary': '#2563EB',
    '--daakyi-primary-hover': '#1D4ED8',
    '--daakyi-primary-light': '#3B82F6',
    '--daakyi-primary-dark': '#1E40AF',
    '--daakyi-primary-focus': 'rgba(37, 99, 235, 0.2)',
    
    '--daakyi-secondary': '#6B7280',
    '--daakyi-secondary-hover': '#5B6470',
    '--daakyi-secondary-light': '#9CA3AF',
    '--daakyi-secondary-dark': '#4B5563',
    '--daakyi-secondary-focus': 'rgba(107, 114, 128, 0.2)',
    
    '--daakyi-accent': '#16A34A',
    '--daakyi-accent-hover': '#15803D',
    '--daakyi-accent-light': '#22C55E',
    '--daakyi-accent-dark': '#166534',
    '--daakyi-accent-focus': 'rgba(22, 163, 74, 0.2)',
    
    '--daakyi-background': '#FAFAFA',
    '--daakyi-background-alt': '#F9FAFB',
    '--daakyi-background-card': '#FFFFFF',
    '--daakyi-background-hover': 'rgba(249, 250, 251, 0.8)',
    
    '--daakyi-text': '#0F172A',
    '--daakyi-text-secondary': '#374151',
    '--daakyi-text-muted': '#6B7280',
    '--daakyi-text-light': '#9CA3AF',
    
    '--daakyi-border': '#E5E7EB',
    '--daakyi-border-light': '#F3F4F6',
    '--daakyi-border-hover': '#D1D5DB',
    '--daakyi-shadow': 'rgba(15, 23, 42, 0.1)',
    '--daakyi-shadow-hover': 'rgba(15, 23, 42, 0.15)',
    
    '--daakyi-error': '#EF4444',
    '--daakyi-error-hover': '#DC2626',
    '--daakyi-error-light': '#F87171',
    '--daakyi-error-dark': '#B91C1C',
    '--daakyi-error-focus': 'rgba(239, 68, 68, 0.2)',
    
    '--daakyi-success': '#16A34A',
    '--daakyi-success-light': 'rgba(22, 163, 74, 0.1)',
    '--daakyi-warning': '#F59E0B',
    '--daakyi-warning-light': 'rgba(245, 158, 11, 0.1)',
    '--daakyi-info': '#2563EB',
    '--daakyi-info-light': 'rgba(37, 99, 235, 0.1)',
    
    // Gradient definitions
    '--daakyi-gradient-primary': 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
    '--daakyi-gradient-success': 'linear-gradient(135deg, #16A34A 0%, #22C55E 100%)',
    '--daakyi-gradient-subtle': 'linear-gradient(135deg, #FFFFFF 0%, #F9FAFB 100%)'
  },
  
  dark: {
    // DAAKYI Dark Theme (Future Implementation)
    '--daakyi-primary': '#3B82F6',
    '--daakyi-primary-hover': '#2563EB',
    '--daakyi-primary-light': '#60A5FA',
    '--daakyi-primary-dark': '#1D4ED8',
    '--daakyi-primary-focus': 'rgba(59, 130, 246, 0.3)',
    
    '--daakyi-secondary': '#9CA3AF',
    '--daakyi-secondary-hover': '#D1D5DB',
    '--daakyi-secondary-light': '#E5E7EB',
    '--daakyi-secondary-dark': '#6B7280',
    '--daakyi-secondary-focus': 'rgba(156, 163, 175, 0.3)',
    
    '--daakyi-accent': '#22C55E',
    '--daakyi-accent-hover': '#16A34A',
    '--daakyi-accent-light': '#4ADE80',
    '--daakyi-accent-dark': '#15803D',
    '--daakyi-accent-focus': 'rgba(34, 197, 94, 0.3)',
    
    '--daakyi-background': '#0F172A',
    '--daakyi-background-alt': '#1E293B',
    '--daakyi-background-card': '#334155',
    '--daakyi-background-hover': 'rgba(30, 41, 59, 0.8)',
    
    '--daakyi-text': '#F8FAFC',
    '--daakyi-text-secondary': '#CBD5E1',
    '--daakyi-text-muted': '#94A3B8',
    '--daakyi-text-light': '#64748B',
    
    '--daakyi-border': '#475569',
    '--daakyi-border-light': '#3F3F46',
    '--daakyi-border-hover': '#64748B',
    '--daakyi-shadow': 'rgba(0, 0, 0, 0.3)',
    '--daakyi-shadow-hover': 'rgba(0, 0, 0, 0.4)',
    
    '--daakyi-error': '#F87171',
    '--daakyi-error-hover': '#EF4444',
    '--daakyi-error-light': '#FCA5A5',
    '--daakyi-error-dark': '#DC2626',
    '--daakyi-error-focus': 'rgba(248, 113, 113, 0.3)',
    
    '--daakyi-success': '#22C55E',
    '--daakyi-success-light': 'rgba(34, 197, 94, 0.2)',
    '--daakyi-warning': '#FBBF24',
    '--daakyi-warning-light': 'rgba(251, 191, 36, 0.2)',
    '--daakyi-info': '#3B82F6',
    '--daakyi-info-light': 'rgba(59, 130, 246, 0.2)',
    
    // Dark theme gradients
    '--daakyi-gradient-primary': 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
    '--daakyi-gradient-success': 'linear-gradient(135deg, #22C55E 0%, #4ADE80 100%)',
    '--daakyi-gradient-subtle': 'linear-gradient(135deg, #334155 0%, #1E293B 100%)'
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [systemTheme, setSystemTheme] = useState('light');
  const [isInitialized, setIsInitialized] = useState(false);

  // Detect system theme preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');
    
    const handler = (e) => setSystemTheme(e.matches ? 'dark' : 'light');
    mediaQuery.addListener(handler);
    
    return () => mediaQuery.removeListener(handler);
  }, []);

  // Load saved theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('daakyi-theme');
    if (savedTheme && themes[savedTheme]) {
      setTheme(savedTheme);
    } else {
      // Default to system theme if no preference saved
      setTheme(systemTheme);
    }
    setIsInitialized(true);
  }, [systemTheme]);

  // Apply theme to CSS variables
  useEffect(() => {
    if (!isInitialized) return;
    
    const root = document.documentElement;
    const themeVars = themes[theme];
    
    // Add transition class for smooth theme changes
    root.classList.add('daakyi-theme-transition');
    
    // Apply theme variables
    Object.entries(themeVars).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
    
    // Update data attribute for CSS selectors
    root.setAttribute('data-theme', theme);
    
    // Save preference
    localStorage.setItem('daakyi-theme', theme);
    
    // Remove transition class after animation
    setTimeout(() => {
      root.classList.remove('daakyi-theme-transition');
    }, 300);
    
    // Announce theme change to screen readers
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = `Theme changed to ${theme} mode`;
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
    
  }, [theme, isInitialized]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const value = {
    theme,
    setTheme,
    toggleTheme,
    systemTheme,
    themes: Object.keys(themes)
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;