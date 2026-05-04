import { useState, useEffect } from 'react';

/**
 * Debounce hook - delays value update until after specified delay
 * @param {any} value - Value to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {any} Debounced value
 */
const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Debounced function hook - creates debounced version of a function
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const useDebouncedCallback = (fn, delay = 500) => {
  const [timer, setTimer] = useState(null);

  const debouncedFn = (...args) => {
    if (timer) clearTimeout(timer);
    const newTimer = setTimeout(() => {
      fn(...args);
    }, delay);
    setTimer(newTimer);
  };

  useEffect(() => {
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [timer]);

  return debouncedFn;
};

/**
 * Debounced search hook - specifically for search inputs
 * @param {Function} searchFn - Search function
 * @param {number} delay - Delay in milliseconds
 * @returns {Object} Search state and handlers
 */
export const useDebouncedSearch = (searchFn, delay = 500) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const debouncedQuery = useDebounce(query, delay);

  useEffect(() => {
    const performSearch = async () => {
      if (debouncedQuery.trim()) {
        setIsSearching(true);
        try {
          const searchResults = await searchFn(debouncedQuery);
          setResults(searchResults);
        } catch (error) {
          console.error('Search error:', error);
          setResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults([]);
      }
    };

    performSearch();
  }, [debouncedQuery, searchFn]);

  return {
    query,
    setQuery,
    results,
    isSearching,
    clearSearch: () => setQuery(''),
  };
};

export default useDebounce;