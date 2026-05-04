import { VALIDATION_RULES } from './constants';

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {Object} { isValid, error }
 */
export const validateEmail = (email) => {
  if (!email) return { isValid: true, error: null };
  
  if (email.length > VALIDATION_RULES.EMAIL.MAX_LENGTH) {
    return { isValid: false, error: `Email cannot exceed ${VALIDATION_RULES.EMAIL.MAX_LENGTH} characters` };
  }
  
  if (!VALIDATION_RULES.EMAIL.PATTERN.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate name
 * @param {string} name - Name to validate
 * @returns {Object} { isValid, error }
 */
export const validateName = (name) => {
  if (!name) return { isValid: true, error: null };
  
  if (name.length < VALIDATION_RULES.NAME.MIN_LENGTH) {
    return { isValid: false, error: `Name must be at least ${VALIDATION_RULES.NAME.MIN_LENGTH} characters` };
  }
  
  if (name.length > VALIDATION_RULES.NAME.MAX_LENGTH) {
    return { isValid: false, error: `Name cannot exceed ${VALIDATION_RULES.NAME.MAX_LENGTH} characters` };
  }
  
  if (!/^[a-zA-Z\s\-'\.]+$/.test(name)) {
    return { isValid: false, error: 'Name can only contain letters, spaces, hyphens, apostrophes, and periods' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate feedback text
 * @param {string} text - Feedback text to validate
 * @returns {Object} { isValid, error }
 */
export const validateFeedbackText = (text) => {
  if (!text || !text.trim()) {
    return { isValid: false, error: 'Feedback text is required' };
  }
  
  const cleaned = text.trim();
  
  if (cleaned.length < VALIDATION_RULES.FEEDBACK.MIN_LENGTH) {
    return { isValid: false, error: `Feedback must be at least ${VALIDATION_RULES.FEEDBACK.MIN_LENGTH} characters` };
  }
  
  if (cleaned.length > VALIDATION_RULES.FEEDBACK.MAX_LENGTH) {
    return { isValid: false, error: `Feedback cannot exceed ${VALIDATION_RULES.FEEDBACK.MAX_LENGTH} characters` };
  }
  
  // Check for spammy content
  if (cleaned.toUpperCase() === cleaned && cleaned.length > 50) {
    return { isValid: false, error: 'Please avoid using all caps in your feedback' };
  }
  
  // Check for repetitive characters
  if (/(.)\1{10,}/.test(cleaned)) {
    return { isValid: false, error: 'Please avoid repetitive characters' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate category
 * @param {string} category - Category to validate
 * @param {Array} validCategories - List of valid categories
 * @returns {Object} { isValid, error }
 */
export const validateCategory = (category, validCategories = []) => {
  if (!category) return { isValid: true, error: null };
  
  if (validCategories.length > 0 && !validCategories.includes(category)) {
    return { isValid: false, error: `Invalid category. Must be one of: ${validCategories.join(', ')}` };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate sentiment
 * @param {string} sentiment - Sentiment to validate
 * @returns {Object} { isValid, error }
 */
export const validateSentiment = (sentiment) => {
  const validSentiments = ['positive', 'negative', 'neutral', 'mixed', 'pending'];
  
  if (!sentiment) {
    return { isValid: false, error: 'Sentiment is required' };
  }
  
  if (!validSentiments.includes(sentiment)) {
    return { isValid: false, error: `Invalid sentiment. Must be one of: ${validSentiments.join(', ')}` };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate priority
 * @param {string} priority - Priority to validate
 * @returns {Object} { isValid, error }
 */
export const validatePriority = (priority) => {
  const validPriorities = ['P0', 'P1', 'P2', 'P3'];
  
  if (!priority) {
    return { isValid: false, error: 'Priority is required' };
  }
  
  if (!validPriorities.includes(priority)) {
    return { isValid: false, error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate URL
 * @param {string} url - URL to validate
 * @returns {Object} { isValid, error }
 */
export const validateUrl = (url) => {
  if (!url) return { isValid: true, error: null };
  
  const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;
  
  if (!urlPattern.test(url)) {
    return { isValid: false, error: 'Please enter a valid URL' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate password
 * @param {string} password - Password to validate
 * @returns {Object} { isValid, error }
 */
export const validatePassword = (password) => {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }
  
  if (password.length < 6) {
    return { isValid: false, error: 'Password must be at least 6 characters' };
  }
  
  if (password.length > 100) {
    return { isValid: false, error: 'Password cannot exceed 100 characters' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate password confirmation
 * @param {string} password - Password
 * @param {string} confirmPassword - Confirmation password
 * @returns {Object} { isValid, error }
 */
export const validatePasswordMatch = (password, confirmPassword) => {
  if (password !== confirmPassword) {
    return { isValid: false, error: 'Passwords do not match' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate pagination parameters
 * @param {number} page - Page number
 * @param {number} pageSize - Page size
 * @returns {Object} { isValid, error }
 */
export const validatePagination = (page, pageSize) => {
  if (page < 1) {
    return { isValid: false, error: 'Page must be at least 1' };
  }
  
  if (pageSize < 1) {
    return { isValid: false, error: 'Page size must be at least 1' };
  }
  
  if (pageSize > 100) {
    return { isValid: false, error: 'Page size cannot exceed 100' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate date range
 * @param {string|Date} startDate - Start date
 * @param {string|Date} endDate - End date
 * @returns {Object} { isValid, error }
 */
export const validateDateRange = (startDate, endDate) => {
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { isValid: false, error: 'Invalid date format' };
    }
    
    if (start > end) {
      return { isValid: false, error: 'Start date must be before end date' };
    }
  }
  
  return { isValid: true, error: null };
};

/**
 * Sanitize input (remove HTML tags, trim, etc.)
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized input
 */
export const sanitizeInput = (input) => {
  if (!input) return '';
  
  let sanitized = input
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove script tags
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove javascript protocol
    .replace(/javascript:/gi, '')
    // Remove onclick handlers
    .replace(/on\w+="[^"]*"/gi, '');
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  return sanitized;
};

/**
 * Validate complete feedback form
 * @param {Object} formData - Form data to validate
 * @returns {Object} { isValid, errors }
 */
export const validateFeedbackForm = (formData) => {
  const errors = {};
  
  // Validate feedback text
  const textValidation = validateFeedbackText(formData.feedback_text);
  if (!textValidation.isValid) {
    errors.feedback_text = textValidation.error;
  }
  
  // Validate email
  const emailValidation = validateEmail(formData.customer_email);
  if (!emailValidation.isValid) {
    errors.customer_email = emailValidation.error;
  }
  
  // Validate name
  const nameValidation = validateName(formData.customer_name);
  if (!nameValidation.isValid) {
    errors.customer_name = nameValidation.error;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};