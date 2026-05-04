import { useState, useCallback, useEffect } from 'react';
import feedbackService from '../services/feedbackService';

const useFeedback = (initialFilters = {}) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState(initialFilters);

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        page: pagination.page,
        page_size: pagination.pageSize,
        ...filters
      };
      
      const response = await feedbackService.getAllFeedback(params);
      
      if (response.success) {
        setFeedbacks(response.data?.items || response.items || []);
        setPagination(prev => ({
          ...prev,
          total: response.total || 0,
          totalPages: response.total_pages || 0
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch feedback');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, filters]);

  const createFeedback = useCallback(async (feedbackData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await feedbackService.createFeedback(feedbackData);
      
      if (response.success) {
        // Refresh list after creation
        await fetchFeedbacks();
        return response.data;
      }
      throw new Error(response.message || 'Failed to create feedback');
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchFeedbacks]);

  const updateFeedback = useCallback(async (id, feedbackData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await feedbackService.updateFeedback(id, feedbackData);
      
      if (response.success) {
        // Update local state
        setFeedbacks(prev => 
          prev.map(f => f.id === id ? response.data : f)
        );
        return response.data;
      }
      throw new Error(response.message || 'Failed to update feedback');
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteFeedback = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await feedbackService.deleteFeedback(id);
      
      if (response.success) {
        // Remove from local state
        setFeedbacks(prev => prev.filter(f => f.id !== id));
        return true;
      }
      throw new Error(response.message || 'Failed to delete feedback');
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reprocessFeedback = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await feedbackService.reprocessFeedback(id);
      
      if (response.success) {
        // Update local state
        setFeedbacks(prev => 
          prev.map(f => f.id === id ? response.data : f)
        );
        return response.data;
      }
      throw new Error(response.message || 'Failed to reprocess feedback');
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [initialFilters]);

  const goToPage = useCallback((page) => {
    setPagination(prev => ({ ...prev, page }));
  }, []);

  const setPageSize = useCallback((pageSize) => {
    setPagination(prev => ({ ...prev, pageSize, page: 1 }));
  }, []);

  // Auto-fetch on dependencies change
  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  return {
    // State
    feedbacks,
    loading,
    error,
    pagination,
    filters,
    
    // Actions
    fetchFeedbacks,
    createFeedback,
    updateFeedback,
    deleteFeedback,
    reprocessFeedback,
    updateFilters,
    resetFilters,
    goToPage,
    setPageSize,
  };
};

export default useFeedback;