// Utility functions for the application
import Redis from 'ioredis';

// Initialize Redis client
const redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Redis configuration
const DEFAULT_TTL = 3600; // 1 hour in seconds

/**
 * Formats a date to IST (Indian Standard Time)
 * @param {Date|string} date Date to format
 * @param {Object} options Format options
 * @returns {string} Formatted date string
 */
export const formatIST = (date, options = {}) => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    ...options
  });
};

/**
 * Creates an ISO 8601 formatted timestamp string with IST offset
 * @param {Date} date Date to format
 * @returns {string} ISO 8601 formatted timestamp with IST offset
 */
export const createISOTimestampIST = (date = new Date()) => {
  const istDate = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const offset = '+05:30'; // IST offset
  
  const pad = (num) => String(num).padStart(2, '0');
  
  const year = istDate.getFullYear();
  const month = pad(istDate.getMonth() + 1);
  const day = pad(istDate.getDate());
  const hours = pad(istDate.getHours());
  const minutes = pad(istDate.getMinutes());
  const seconds = pad(istDate.getSeconds());
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${offset}`;
};

/**
 * Get data from Redis cache
 * @param {string} key Cache key
 * @returns {Promise<any>} Cached data or null if not found
 */
export const getCachedData = async (key) => {
  try {
    const cachedData = await redisClient.get(key);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
    return null;
  } catch (error) {
    console.error('Redis cache error:', error);
    return null;
  }
};

/**
 * Set data in Redis cache with TTL
 * @param {string} key Cache key
 * @param {any} data Data to cache
 * @param {number} ttl Time to live in seconds (default: 1 hour)
 * @returns {Promise<boolean>} Success status
 */
export const setCachedData = async (key, data, ttl = DEFAULT_TTL) => {
  try {
    await redisClient.set(key, JSON.stringify(data), 'EX', ttl);
    return true;
  } catch (error) {
    console.error('Redis cache error:', error);
    return false;
  }
};

/**
 * Fetch data with automatic retry and Redis caching
 * @param {string} url URL to fetch
 * @param {string} cacheKey Redis cache key
 * @param {number} cacheTTL Cache TTL in seconds (default: 1 hour)
 * @param {Object} options Fetch options
 * @param {number} retries Number of retries
 * @param {number} retryDelay Delay between retries in milliseconds
 * @returns {Promise<any>} Fetch result data
 */
export const fetchWithCache = async (url, cacheKey, cacheTTL = DEFAULT_TTL, options = {}, retries = 3, retryDelay = 1000) => {
  try {
    // Try to get data from cache first
    const cachedData = await getCachedData(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // If not in cache, fetch from source
    const response = await fetchWithRetry(url, options, retries, retryDelay);
    const data = await response.json();
    
    // Store in cache
    await setCachedData(cacheKey, data, cacheTTL);
    
    return data;
  } catch (error) {
    console.error('Fetch with cache error:', error);
    throw error;
  }
};

/**
 * Throttles a function to limit how often it can be called
 * @param {Function} func Function to throttle
 * @param {number} limit Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit) => {
  let inThrottle;
  
  return function(...args) {
    const context = this;
    
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Debounces a function to delay its execution
 * @param {Function} func Function to debounce
 * @param {number} delay Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, delay) => {
  let timeoutId;
  
  return function(...args) {
    const context = this;
    
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, delay);
  };
};

/**
 * Fetches data with automatic retry on failure
 * @param {string} url URL to fetch
 * @param {Object} options Fetch options
 * @param {number} retries Number of retries
 * @param {number} retryDelay Delay between retries in milliseconds
 * @returns {Promise} Fetch promise
 */
export const fetchWithRetry = async (url, options = {}, retries = 3, retryDelay = 1000) => {
  try {
    return await fetch(url, options);
  } catch (err) {
    if (retries <= 0) {
      throw err;
    }
    
    await new Promise(resolve => setTimeout(resolve, retryDelay));
    return fetchWithRetry(url, options, retries - 1, retryDelay * 2);
  }
};

/**
 * Formats a number with appropriate units
 * @param {number} value Number to format
 * @param {string} unit Unit to append
 * @param {number} decimals Number of decimal places
 * @returns {string} Formatted number with unit
 */
export const formatWithUnit = (value, unit, decimals = 1) => {
  return `${value.toFixed(decimals)} ${unit}`;
};

/**
 * Calculates the time difference between two dates
 * @param {Date|string} startDate Start date
 * @param {Date|string} endDate End date
 * @returns {Object} Object containing time difference in various units
 */
export const getTimeDifference = (startDate, endDate) => {
  const start = startDate instanceof Date ? startDate : new Date(startDate);
  const end = endDate instanceof Date ? endDate : new Date(endDate);
  
  const diffMs = Math.abs(end - start);
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  return {
    milliseconds: diffMs,
    seconds: diffSecs,
    minutes: diffMins,
    hours: diffHours,
    days: diffDays
  };
};
