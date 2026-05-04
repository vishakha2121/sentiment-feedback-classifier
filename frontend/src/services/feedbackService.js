import api, { endpoints } from './api';

class FeedbackService {
  /**
   * Get all feedback with pagination and filters
   * @param {Object} params - Query parameters
   * @returns {Promise} List of feedback
   */
  async getAllFeedback(params = {}) {
    try {
      const response = await api.get(endpoints.feedback.list, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get single feedback by ID
   * @param {number} id - Feedback ID
   * @returns {Promise} Feedback object
   */
  async getFeedbackById(id) {
    try {
      const response = await api.get(endpoints.feedback.get(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Create new feedback
   * @param {Object} feedbackData - Feedback data
   * @returns {Promise} Created feedback with analysis
   */
  async createFeedback(feedbackData) {
    try {
      const response = await api.post(endpoints.feedback.create, feedbackData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update existing feedback
   * @param {number} id - Feedback ID
   * @param {Object} feedbackData - Updated data
   * @returns {Promise} Updated feedback
   */
  async updateFeedback(id, feedbackData) {
    try {
      const response = await api.put(endpoints.feedback.update(id), feedbackData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete feedback
   * @param {number} id - Feedback ID
   * @returns {Promise} Deletion confirmation
   */
  async deleteFeedback(id) {
    try {
      const response = await api.delete(endpoints.feedback.delete(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get urgent feedback (P0 and P1)
   * @param {number} limit - Max number of items
   * @returns {Promise} List of urgent feedback
   */
  async getUrgentFeedback(limit = 50) {
    try {
      const response = await api.get(endpoints.feedback.urgent, { params: { limit } });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Reprocess feedback for fresh analysis
   * @param {number} id - Feedback ID
   * @returns {Promise} Reprocessed feedback
   */
  async reprocessFeedback(id) {
    try {
      const response = await api.post(endpoints.feedback.reprocess(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get feedback statistics
   * @param {Object} params - Query parameters
   * @returns {Promise} Statistics object
   */
  async getFeedbackStats(params = {}) {
    try {
      const response = await api.get(endpoints.analytics.dashboard, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Search feedback by keyword
   * @param {string} query - Search query
   * @returns {Promise} Search results
   */
  async searchFeedback(query) {
    try {
      const response = await api.get(endpoints.feedback.list, {
        params: { search: query }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get feedback by sentiment
   * @param {string} sentiment - positive/negative/neutral/mixed
   * @returns {Promise} Filtered feedback
   */
  async getFeedbackBySentiment(sentiment) {
    try {
      const response = await api.get(endpoints.feedback.list, {
        params: { sentiment }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get feedback by priority
   * @param {string} priority - P0/P1/P2/P3
   * @returns {Promise} Filtered feedback
   */
  async getFeedbackByPriority(priority) {
    try {
      const response = await api.get(endpoints.feedback.list, {
        params: { priority }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors
   * @param {Error} error - Error object
   * @returns {Error} Formatted error
   */
  handleError(error) {
    const formattedError = new Error(error.message || 'Feedback service error');
    formattedError.originalError = error;
    formattedError.status = error.response?.status;
    formattedError.data = error.response?.data;
    return formattedError;
  }
}

export default new FeedbackService();