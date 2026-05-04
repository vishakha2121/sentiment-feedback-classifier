import { useState, useEffect, useCallback } from 'react';

/**
 * Local storage hook - sync state with localStorage
 * @param {string} key - Storage key
 * @param {any} initialValue - Initial value
 * @returns {Array} [storedValue, setValue, removeValue]
 */
const useLocalStorage = (key, initialValue) => {
  // Get stored value
  const readValue = useCallback(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState(readValue);

  // Set value to localStorage
  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    try {
      localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Sync across tabs/windows
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === key) {
        setStoredValue(event.newValue ? JSON.parse(event.newValue) : initialValue);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
};

/**
 * Hook for managing user preferences
 * @returns {Object} User preferences
 */
export const useUserPreferences = () => {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [notifications, setNotifications] = useLocalStorage('notifications', true);
  const [autoRefresh, setAutoRefresh] = useLocalStorage('autoRefresh', true);
  const [refreshInterval, setRefreshInterval] = useLocalStorage('refreshInterval', 30);
  const [itemsPerPage, setItemsPerPage] = useLocalStorage('itemsPerPage', 20);
  const [compactView, setCompactView] = useLocalStorage('compactView', false);

  return {
    theme,
    setTheme,
    notifications,
    setNotifications,
    autoRefresh,
    setAutoRefresh,
    refreshInterval,
    setRefreshInterval,
    itemsPerPage,
    setItemsPerPage,
    compactView,
    setCompactView,
  };
};

/**
 * Hook for managing authentication state
 * @returns {Object} Auth state and methods
 */
export const useAuthState = () => {
  const [isAuthenticated, setIsAuthenticated] = useLocalStorage('isAuthenticated', false);
  const [user, setUser] = useLocalStorage('userData', null);
  const [token, setToken] = useLocalStorage('authToken', null);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  return {
    isAuthenticated,
    user,
    token,
    login,
    logout,
  };
};

export default useLocalStorage;