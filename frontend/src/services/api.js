import axios from 'axios';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if exists
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 401) {
        // Unauthorized - clear token and redirect to login
        localStorage.removeItem('authToken');
        localStorage.removeItem('isAuthenticated');
        window.location.href = '/login';
      }
      
      if (status === 403) {
        console.error('Forbidden: You don\'t have permission');
      }
      
      if (status === 404) {
        console.error('Resource not found');
      }
      
      if (status === 500) {
        console.error('Server error:', data);
      }
      
      error.message = data?.detail || data?.message || 'An error occurred';
    } else if (error.request) {
      // Request was made but no response
      error.message = 'Unable to connect to server. Please check your connection.';
    } else {
      // Something else happened
      error.message = error.message || 'Request failed';
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const endpoints = {
  // Feedback endpoints
  feedback: {
    list: '/api/feedback/',
    create: '/api/feedback/',
    get: (id) => `/api/feedback/${id}`,
    update: (id) => `/api/feedback/${id}`,
    delete: (id) => `/api/feedback/${id}`,
    urgent: '/api/feedback/urgent/all',
    reprocess: (id) => `/api/feedback/${id}/reprocess`,
  },
  
  // Analytics endpoints
  analytics: {
    dashboard: '/api/analytics/dashboard',
    sentimentTrend: '/api/analytics/sentiment/trend',
    priorityDistribution: '/api/analytics/priority/distribution',
    topIssues: '/api/analytics/insights/top-issues',
    weeklySummary: '/api/analytics/summary/weekly',
  },
  
  // Reports endpoints
  reports: {
    list: '/api/reports/',
    generate: '/api/reports/generate',
    get: (id) => `/api/reports/${id}`,
    delete: (id) => `/api/reports/${id}`,
    export: (id) => `/api/reports/export/${id}/json`,
    compare: '/api/reports/compare',
    auto: '/api/reports/generate/auto',
  },
  
  // System endpoints
  system: {
    health: '/health',
    root: '/',
  },
};

export default api;