import api, { endpoints } from './api';

class ReportService {
  /**
   * Get all reports
   * @param {Object} params - Query parameters (limit, report_type)
   * @returns {Promise} List of reports
   */
  async getAllReports(params = {}) {
    try {
      const response = await api.get(endpoints.reports.list, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get single report by ID
   * @param {number} id - Report ID
   * @returns {Promise} Report object
   */
  async getReportById(id) {
    try {
      const response = await api.get(endpoints.reports.get(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Generate new report
   * @param {Object} reportData - Report configuration
   * @returns {Promise} Generated report
   */
  async generateReport(reportData) {
    try {
      const response = await api.post(endpoints.reports.generate, reportData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete report
   * @param {number} id - Report ID
   * @returns {Promise} Deletion confirmation
   */
  async deleteReport(id) {
    try {
      const response = await api.delete(endpoints.reports.delete(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Export report as JSON
   * @param {number} id - Report ID
   * @returns {Promise} Export data
   */
  async exportReport(id) {
    try {
      const response = await api.get(endpoints.reports.export(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Compare two reports
   * @param {number} id1 - First report ID
   * @param {number} id2 - Second report ID
   * @returns {Promise} Comparison data
   */
  async compareReports(id1, id2) {
    try {
      const response = await api.post(endpoints.reports.compare, null, {
        params: { report_id_1: id1, report_id_2: id2 }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Generate auto report (last 30 days)
   * @returns {Promise} Generated report
   */
  async generateAutoReport() {
    try {
      const response = await api.post(endpoints.reports.auto);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get latest report for dashboard
   * @returns {Promise} Latest report
   */
  async getLatestReport() {
    try {
      const response = await api.get(endpoints.reports.list, { params: { limit: 1 } });
      return response.data?.data?.[0] || null;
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
    const formattedError = new Error(error.message || 'Report service error');
    formattedError.originalError = error;
    formattedError.status = error.response?.status;
    formattedError.data = error.response?.data;
    return formattedError;
  }
}

export default new ReportService();