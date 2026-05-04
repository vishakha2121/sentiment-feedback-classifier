import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';
import axios from 'axios';

// Initial state
const initialState = {
  // User & Auth
  user: null,
  isAuthenticated: false,
  authToken: null,
  
  // UI State
  theme: 'light',
  sidebarOpen: true,
  notifications: [],
  loading: false,
  
  // Data State
  dashboardStats: null,
  recentFeedbacks: [],
  urgentCount: 0,
  
  // Preferences
  preferences: {
    autoRefresh: true,
    refreshInterval: 30,
    itemsPerPage: 20,
    defaultTimeRange: 30,
    soundAlerts: false,
    emailNotifications: false,
    compactView: false,
  },
  
  // System State
  online: navigator.onLine,
  lastSync: null,
  apiStatus: 'unknown',
};

// Action types
const ACTIONS = {
  // Auth actions
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  
  // UI actions
  SET_THEME: 'SET_THEME',
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',
  SET_LOADING: 'SET_LOADING',
  
  // Data actions
  SET_DASHBOARD_STATS: 'SET_DASHBOARD_STATS',
  SET_RECENT_FEEDBACKS: 'SET_RECENT_FEEDBACKS',
  SET_URGENT_COUNT: 'SET_URGENT_COUNT',
  
  // Preferences actions
  UPDATE_PREFERENCES: 'UPDATE_PREFERENCES',
  
  // System actions
  SET_ONLINE_STATUS: 'SET_ONLINE_STATUS',
  SET_LAST_SYNC: 'SET_LAST_SYNC',
  SET_API_STATUS: 'SET_API_STATUS',
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    // Auth actions
    case ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        authToken: action.payload.token,
      };
      
    case ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        authToken: null,
        dashboardStats: null,
        recentFeedbacks: [],
      };
      
    case ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
      
    // UI actions
    case ACTIONS.SET_THEME:
      return {
        ...state,
        theme: action.payload,
      };
      
    case ACTIONS.TOGGLE_SIDEBAR:
      return {
        ...state,
        sidebarOpen: !state.sidebarOpen,
      };
      
    case ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [action.payload, ...state.notifications].slice(0, 50),
      };
      
    case ACTIONS.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };
      
    case ACTIONS.CLEAR_NOTIFICATIONS:
      return {
        ...state,
        notifications: [],
      };
      
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
      
    // Data actions
    case ACTIONS.SET_DASHBOARD_STATS:
      return {
        ...state,
        dashboardStats: action.payload,
      };
      
    case ACTIONS.SET_RECENT_FEEDBACKS:
      return {
        ...state,
        recentFeedbacks: action.payload,
      };
      
    case ACTIONS.SET_URGENT_COUNT:
      return {
        ...state,
        urgentCount: action.payload,
      };
      
    // Preferences actions
    case ACTIONS.UPDATE_PREFERENCES:
      return {
        ...state,
        preferences: { ...state.preferences, ...action.payload },
      };
      
    // System actions
    case ACTIONS.SET_ONLINE_STATUS:
      return {
        ...state,
        online: action.payload,
      };
      
    case ACTIONS.SET_LAST_SYNC:
      return {
        ...state,
        lastSync: action.payload,
      };
      
    case ACTIONS.SET_API_STATUS:
      return {
        ...state,
        apiStatus: action.payload,
      };
      
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load saved preferences from localStorage
  useEffect(() => {
    loadSavedPreferences();
    loadTheme();
    checkApiStatus();
    setupNetworkListeners();
    
    setIsInitialized(true);
    
    return () => {
      cleanupNetworkListeners();
    };
  }, []);

  // Auto-refresh dashboard data
  useEffect(() => {
    if (state.preferences.autoRefresh && state.isAuthenticated) {
      const interval = setInterval(() => {
        refreshDashboardData();
      }, state.preferences.refreshInterval * 1000);
      
      return () => clearInterval(interval);
    }
  }, [state.preferences.autoRefresh, state.preferences.refreshInterval, state.isAuthenticated]);

  // Save theme to localStorage when it changes
  useEffect(() => {
    if (state.theme) {
      localStorage.setItem('theme', state.theme);
      if (state.theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }
  }, [state.theme]);

  // Save preferences to localStorage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('appPreferences', JSON.stringify(state.preferences));
    }
  }, [state.preferences, isInitialized]);

  // Load saved preferences
  const loadSavedPreferences = () => {
    const savedPrefs = localStorage.getItem('appPreferences');
    if (savedPrefs) {
      try {
        const prefs = JSON.parse(savedPrefs);
        dispatch({ type: ACTIONS.UPDATE_PREFERENCES, payload: prefs });
      } catch (e) {
        console.error('Error loading preferences:', e);
      }
    }
  };

  // Load theme from localStorage
  const loadTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
      dispatch({ type: ACTIONS.SET_THEME, payload: savedTheme });
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      dispatch({ type: ACTIONS.SET_THEME, payload: prefersDark ? 'dark' : 'light' });
    }
  };

  // Check API status
  const checkApiStatus = async () => {
    try {
      const response = await axios.get('http://localhost:8000/health');
      if (response.status === 200) {
        dispatch({ type: ACTIONS.SET_API_STATUS, payload: 'online' });
      } else {
        dispatch({ type: ACTIONS.SET_API_STATUS, payload: 'degraded' });
      }
    } catch (error) {
      dispatch({ type: ACTIONS.SET_API_STATUS, payload: 'offline' });
    }
  };

  // Setup network listeners
  const setupNetworkListeners = () => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  };

  // Cleanup network listeners
  const cleanupNetworkListeners = () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };

  // Handle online event
  const handleOnline = () => {
    dispatch({ type: ACTIONS.SET_ONLINE_STATUS, payload: true });
    addNotification({
      type: 'success',
      title: 'Back Online',
      message: 'Your connection has been restored.',
      duration: 3000,
    });
    checkApiStatus();
    refreshDashboardData();
  };

  // Handle offline event
  const handleOffline = () => {
    dispatch({ type: ACTIONS.SET_ONLINE_STATUS, payload: false });
    dispatch({ type: ACTIONS.SET_API_STATUS, payload: 'offline' });
    addNotification({
      type: 'warning',
      title: 'You are offline',
      message: 'Please check your internet connection.',
      duration: 5000,
    });
  };

  // Refresh dashboard data
  const refreshDashboardData = async () => {
    if (!state.isAuthenticated) return;
    
    try {
      const response = await axios.get('http://localhost:8000/api/analytics/dashboard');
      if (response.data.success) {
        dispatch({ type: ACTIONS.SET_DASHBOARD_STATS, payload: response.data.data });
        dispatch({ type: ACTIONS.SET_LAST_SYNC, payload: new Date().toISOString() });
      }
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
    }
  };

  // Add notification
  const addNotification = (notification) => {
    const id = Date.now() + Math.random();
    const newNotification = {
      id,
      ...notification,
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: ACTIONS.ADD_NOTIFICATION, payload: newNotification });
    
    // Auto-remove after duration
    if (notification.duration) {
      setTimeout(() => {
        dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: id });
      }, notification.duration);
    }
  };

  // Remove notification
  const removeNotification = (id) => {
    dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: id });
  };

  // Clear all notifications
  const clearNotifications = () => {
    dispatch({ type: ACTIONS.CLEAR_NOTIFICATIONS });
  };

  // Login user
  const login = (user, token) => {
    dispatch({ type: ACTIONS.LOGIN_SUCCESS, payload: { user, token } });
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(user));
    localStorage.setItem('isAuthenticated', 'true');
    addNotification({
      type: 'success',
      title: 'Welcome back!',
      message: `Hello ${user.name || user.email}, you have successfully logged in.`,
      duration: 3000,
    });
    refreshDashboardData();
  };

  // Logout user
  const logout = () => {
    dispatch({ type: ACTIONS.LOGOUT });
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isAuthenticated');
    addNotification({
      type: 'info',
      title: 'Logged out',
      message: 'You have been successfully logged out.',
      duration: 3000,
    });
  };

  // Update user profile
  const updateUser = (userData) => {
    dispatch({ type: ACTIONS.UPDATE_USER, payload: userData });
    const currentUser = JSON.parse(localStorage.getItem('userData') || '{}');
    localStorage.setItem('userData', JSON.stringify({ ...currentUser, ...userData }));
  };

  // Toggle theme
  const toggleTheme = () => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    dispatch({ type: ACTIONS.SET_THEME, payload: newTheme });
    addNotification({
      type: 'info',
      title: `${newTheme === 'dark' ? 'Dark' : 'Light'} Mode`,
      message: `Theme switched to ${newTheme} mode.`,
      duration: 2000,
    });
  };

  // Toggle sidebar
  const toggleSidebar = () => {
    dispatch({ type: ACTIONS.TOGGLE_SIDEBAR });
  };

  // Update preferences
  const updatePreferences = (preferences) => {
    dispatch({ type: ACTIONS.UPDATE_PREFERENCES, payload: preferences });
    addNotification({
      type: 'success',
      title: 'Preferences Updated',
      message: 'Your preferences have been saved.',
      duration: 2000,
    });
  };

  // Set dashboard stats
  const setDashboardStats = (stats) => {
    dispatch({ type: ACTIONS.SET_DASHBOARD_STATS, payload: stats });
  };

  // Set recent feedbacks
  const setRecentFeedbacks = (feedbacks) => {
    dispatch({ type: ACTIONS.SET_RECENT_FEEDBACKS, payload: feedbacks });
  };

  // Set urgent count
  const setUrgentCount = (count) => {
    dispatch({ type: ACTIONS.SET_URGENT_COUNT, payload: count });
  };

  // Set loading state
  const setLoading = (loading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: loading });
  };

  // Context value
  const contextValue = {
    // State
    ...state,
    isInitialized,
    
    // Auth methods
    login,
    logout,
    updateUser,
    
    // UI methods
    toggleTheme,
    toggleSidebar,
    
    // Notification methods
    addNotification,
    removeNotification,
    clearNotifications,
    
    // Preferences
    updatePreferences,
    
    // Data methods
    setDashboardStats,
    setRecentFeedbacks,
    setUrgentCount,
    setLoading,
    refreshDashboardData,
    checkApiStatus,
    
    // Helper methods
    isOnline: () => state.online,
    isApiOnline: () => state.apiStatus === 'online',
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use app context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Custom hook for notifications
export const useNotification = () => {
  const { addNotification, removeNotification, clearNotifications, notifications } = useApp();
  
  const success = (message, title = 'Success') => {
    addNotification({ type: 'success', title, message, duration: 3000 });
  };
  
  const error = (message, title = 'Error') => {
    addNotification({ type: 'error', title, message, duration: 5000 });
  };
  
  const warning = (message, title = 'Warning') => {
    addNotification({ type: 'warning', title, message, duration: 4000 });
  };
  
  const info = (message, title = 'Info') => {
    addNotification({ type: 'info', title, message, duration: 3000 });
  };
  
  return {
    notifications,
    success,
    error,
    warning,
    info,
    remove: removeNotification,
    clear: clearNotifications,
  };
};

// Custom hook for theme
export const useTheme = () => {
  const { theme, toggleTheme } = useApp();
  return { theme, toggleTheme, isDark: theme === 'dark', isLight: theme === 'light' };
};

// Custom hook for authentication
export const useAuth = () => {
  const { user, isAuthenticated, login, logout, updateUser } = useApp();
  return { user, isAuthenticated, login, logout, updateUser };
};

// Custom hook for preferences
export const usePreferences = () => {
  const { preferences, updatePreferences } = useApp();
  return { preferences, updatePreferences };
};

// Custom hook for dashboard data
export const useDashboardData = () => {
  const { dashboardStats, recentFeedbacks, urgentCount, refreshDashboardData, setDashboardStats } = useApp();
  return {
    dashboardStats,
    recentFeedbacks,
    urgentCount,
    refreshDashboardData,
    setDashboardStats,
  };
};

// Custom hook for loading state
export const useLoading = () => {
  const { loading, setLoading } = useApp();
  return { loading, setLoading };
};

// Custom hook for online status
export const useOnlineStatus = () => {
  const { online, apiStatus, isOnline, isApiOnline } = useApp();
  return { online, apiStatus, isOnline, isApiOnline };
};

export default AppContext;