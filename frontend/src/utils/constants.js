// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  TIMEOUT: 30000,
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000,
};

// App Configuration
export const APP_CONFIG = {
  NAME: 'Sentiment AI',
  VERSION: '1.0.0',
  DESCRIPTION: 'Customer Feedback Classifier',
  COMPANY: 'Sentiment AI Inc.',
  YEAR: new Date().getFullYear(),
};

// Sentiment Types
export const SENTIMENT_TYPES = {
  POSITIVE: { value: 'positive', label: 'Positive', icon: '😊', color: '#10b981', bg: '#d1fae5' },
  NEGATIVE: { value: 'negative', label: 'Negative', icon: '😞', color: '#ef4444', bg: '#fee2e2' },
  NEUTRAL: { value: 'neutral', label: 'Neutral', icon: '😐', color: '#6b7280', bg: '#f3f4f6' },
  MIXED: { value: 'mixed', label: 'Mixed', icon: '🤔', color: '#f59e0b', bg: '#fef3c7' },
  PENDING: { value: 'pending', label: 'Pending', icon: '⏳', color: '#f59e0b', bg: '#fef3c7' },
};

// Priority Levels
export const PRIORITY_LEVELS = {
  P0: { value: 'P0', label: 'Critical', icon: '🚨', color: '#ef4444', bg: '#fee2e2', action: 'Immediate', hours: 0 },
  P1: { value: 'P1', label: 'High', icon: '⚠️', color: '#f97316', bg: '#ffedd5', action: '24 hours', hours: 24 },
  P2: { value: 'P2', label: 'Medium', icon: '📌', color: '#f59e0b', bg: '#fef3c7', action: '1 week', hours: 168 },
  P3: { value: 'P3', label: 'Low', icon: '✅', color: '#10b981', bg: '#d1fae5', action: 'Next sprint', hours: 336 },
};

// Feedback Categories
export const FEEDBACK_CATEGORIES = {
  PRODUCT: { value: 'product', label: 'Product', icon: '📦' },
  SERVICE: { value: 'service', label: 'Service', icon: '🛎️' },
  BILLING: { value: 'billing', label: 'Billing', icon: '💰' },
  SUPPORT: { value: 'support', label: 'Support', icon: '🎧' },
  BUG: { value: 'bug', label: 'Bug', icon: '🐛' },
  FEATURE_REQUEST: { value: 'feature_request', label: 'Feature Request', icon: '💡' },
  OTHER: { value: 'other', label: 'Other', icon: '📝' },
};

// Complaint Types
export const COMPLAINT_TYPES = {
  BUG: { value: 'bug', label: 'Bug Report', icon: '🐛', priority: 'P1' },
  FEATURE_REQUEST: { value: 'feature_request', label: 'Feature Request', icon: '💡', priority: 'P2' },
  SUPPORT: { value: 'support', label: 'Support Issue', icon: '🎧', priority: 'P1' },
  BILLING: { value: 'billing', label: 'Billing Issue', icon: '💰', priority: 'P0' },
  OTHER: { value: 'other', label: 'Other', icon: '📝', priority: 'P3' },
};

// Report Types
export const REPORT_TYPES = {
  SENTIMENT_SUMMARY: { value: 'sentiment_summary', label: 'Sentiment Summary', icon: '📊', description: 'Overview of customer sentiment trends' },
  PRIORITY_REPORT: { value: 'priority_report', label: 'Priority Report', icon: '⚠️', description: 'Prioritized list of action items' },
  DETAILED_ANALYSIS: { value: 'detailed_analysis', label: 'Detailed Analysis', icon: '🔍', description: 'Comprehensive analysis with insights' },
};

// Time Ranges
export const TIME_RANGES = [
  { value: 7, label: 'Last 7 Days', days: 7 },
  { value: 30, label: 'Last 30 Days', days: 30 },
  { value: 90, label: 'Last 90 Days', days: 90 },
  { value: 365, label: 'Last Year', days: 365 },
];

// Pagination Defaults
export const PAGINATION_DEFAULTS = {
  PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  INITIAL_PAGE: 1,
};

// Chart Colors
export const CHART_COLORS = {
  PRIMARY: '#6366f1',
  SECONDARY: '#8b5cf6',
  SUCCESS: '#10b981',
  ERROR: '#ef4444',
  WARNING: '#f59e0b',
  INFO: '#3b82f6',
  NEUTRAL: '#6b7280',
  BACKGROUND: '#f3f4f6',
};

// Validation Rules
export const VALIDATION_RULES = {
  FEEDBACK: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 5000,
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100,
  },
  EMAIL: {
    MAX_LENGTH: 200,
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  IS_AUTHENTICATED: 'isAuthenticated',
  THEME: 'theme',
  APP_SETTINGS: 'appSettings',
};

// Routes
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/',
  ANALYZER: '/analyzer',
  REPORTS: '/reports',
  SETTINGS: '/settings',
  LOGIN: '/login',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to server. Please check your connection.',
  UNAUTHORIZED: 'Please login to continue.',
  FORBIDDEN: 'You don\'t have permission to access this resource.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Something went wrong. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  FEEDBACK_CREATED: 'Feedback submitted and analyzed successfully!',
  FEEDBACK_UPDATED: 'Feedback updated successfully!',
  FEEDBACK_DELETED: 'Feedback deleted successfully!',
  REPORT_GENERATED: 'Report generated successfully!',
  REPORT_DELETED: 'Report deleted successfully!',
  SETTINGS_SAVED: 'Settings saved successfully!',
};