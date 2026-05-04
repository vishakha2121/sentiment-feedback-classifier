import api from './api';

class AuthService {
  constructor() {
    this.tokenKey = 'authToken';
    this.userKey = 'userData';
    this.authKey = 'isAuthenticated';
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} Login response
   */
  async login(email, password) {
    try {
      // For demo purposes - replace with actual API call
      // const response = await api.post('/api/auth/login', { email, password });
      
      // Demo login simulation
      if (email && password) {
        const token = btoa(`${email}:${Date.now()}`);
        const user = { email, name: email.split('@')[0], role: 'user' };
        
        this.setToken(token);
        this.setUser(user);
        this.setAuthenticated(true);
        
        return {
          success: true,
          data: { token, user }
        };
      }
      
      throw new Error('Invalid credentials');
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise} Registration response
   */
  async register(userData) {
    try {
      // For demo purposes - replace with actual API call
      // const response = await api.post('/api/auth/register', userData);
      
      const { username, email, password } = userData;
      if (email && password && username) {
        const token = btoa(`${email}:${Date.now()}`);
        const user = { email, name: username, role: 'user' };
        
        this.setToken(token);
        this.setUser(user);
        this.setAuthenticated(true);
        
        return {
          success: true,
          data: { token, user }
        };
      }
      
      throw new Error('Invalid registration data');
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Logout user
   */
  logout() {
    this.clearToken();
    this.clearUser();
    this.setAuthenticated(false);
    window.location.href = '/login';
  }

  /**
   * Get current user
   * @returns {Object|null} User object or null
   */
  getCurrentUser() {
    const userStr = localStorage.getItem(this.userKey);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return localStorage.getItem(this.authKey) === 'true' && this.getToken() !== null;
  }

  /**
   * Get auth token
   * @returns {string|null} Auth token
   */
  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Set auth token
   * @param {string} token - Auth token
   */
  setToken(token) {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Clear auth token
   */
  clearToken() {
    localStorage.removeItem(this.tokenKey);
  }

  /**
   * Set user data
   * @param {Object} user - User object
   */
  setUser(user) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * Clear user data
   */
  clearUser() {
    localStorage.removeItem(this.userKey);
  }

  /**
   * Set authentication status
   * @param {boolean} status - Auth status
   */
  setAuthenticated(status) {
    localStorage.setItem(this.authKey, status.toString());
  }

  /**
   * Refresh token
   * @returns {Promise} New token
   */
  async refreshToken() {
    try {
      // Implement token refresh logic
      // const response = await api.post('/api/auth/refresh');
      // this.setToken(response.data.token);
      return this.getToken();
    } catch (error) {
      this.logout();
      throw error;
    }
  }

  /**
   * Handle API errors
   * @param {Error} error - Error object
   * @returns {Error} Formatted error
   */
  handleError(error) {
    const formattedError = new Error(error.message || 'Authentication error');
    formattedError.originalError = error;
    return formattedError;
  }
}

export default new AuthService();