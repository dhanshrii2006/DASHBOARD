// Utility functions for the alert system
import axios from 'axios';
import { createISOTimestampIST, getCachedData, setCachedData } from './utils';

// Cache keys
const FORECAST_CACHE_KEY = 'forecast-data';
const KP_INDEX_CACHE_KEY = 'kp-index-data';
const FORECAST_CACHE_TTL = 3600; // 1 hour in seconds

/**
 * Alert severity levels
 */
export const AlertSeverity = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  EXTREME: 'extreme'
};

/**
 * Alert categories
 */
export const AlertCategory = {
  CME: 'cme',
  SOLAR_FLARE: 'solar_flare',
  SOLAR_WIND: 'solar_wind',
  GEOMAGNETIC: 'geomagnetic',
  SYSTEM: 'system'
};

/**
 * Fetches the current Kp index from NOAA API
 * @returns {Promise<Object>} Current Kp index data
 */
export const fetchKpIndex = async () => {
  try {
    // Check if data is cached
    const cachedData = await getCachedData(KP_INDEX_CACHE_KEY);
    if (cachedData) {
      return cachedData;
    }
    
    // Fetch from NOAA API
    const response = await axios.get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');
    
    if (response.data && Array.isArray(response.data) && response.data.length > 1) {
      // NOAA API returns a 2D array with headers and data
      // First row is headers, rest are data points
      const headers = response.data[0];
      const latestData = response.data[response.data.length - 1];
      
      const timeIndex = headers.indexOf('time_tag');
      const kpIndex = headers.indexOf('kp_index');
      
      if (timeIndex >= 0 && kpIndex >= 0) {
        const kpData = {
          timestamp: latestData[timeIndex],
          timestampIST: new Date(latestData[timeIndex]).toLocaleString('en-IN', { 
            timeZone: 'Asia/Kolkata' 
          }),
          kpIndex: parseFloat(latestData[kpIndex]),
          source: 'NOAA'
        };
        
        // Cache the data
        await setCachedData(KP_INDEX_CACHE_KEY, kpData, 3600); // 1 hour TTL
        
        return kpData;
      }
    }
    
    throw new Error('Invalid data format from NOAA API');
  } catch (error) {
    console.error('Error fetching Kp index:', error);
    
    // Return fallback data if API fails
    return {
      timestamp: createISOTimestampIST(),
      timestampIST: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      kpIndex: 2.5, // Moderate activity as fallback
      source: 'Fallback',
      error: error.message
    };
  }
};

/**
 * Fetches space weather forecast data
 * @returns {Promise<Object>} Forecast data
 */
export const fetchForecastData = async () => {
  try {
    // Check if data is cached
    const cachedData = await getCachedData(FORECAST_CACHE_KEY);
    if (cachedData) {
      return cachedData;
    }
    
    // In a real implementation, this would fetch from multiple sources
    // such as NOAA SWPC 3-day forecast
    
    // Fetch Kp index as part of forecast
    const kpData = await fetchKpIndex();
    
    // Generate forecast data
    const forecastData = {
      timestamp: createISOTimestampIST(),
      timestampIST: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      currentKpIndex: kpData.kpIndex,
      solarActivityLevel: determineSolarActivityLevel(kpData.kpIndex),
      geomagneticStormProbability: {
        next24h: calculateStormProbability(kpData.kpIndex, 24),
        next48h: calculateStormProbability(kpData.kpIndex, 48),
        next72h: calculateStormProbability(kpData.kpIndex, 72)
      },
      forecast: [
        {
          date: createForecastDate(0),
          kpIndex: kpData.kpIndex,
          solarFlares: {
            cFlares: Math.floor(Math.random() * 5),
            mFlares: Math.floor(Math.random() * 2),
            xFlares: Math.floor(Math.random() * 0.3)
          },
          solarWindSpeed: 400 + Math.floor(Math.random() * 100),
          cmeArrival: Math.random() > 0.8 // 20% chance of CME arrival
        },
        {
          date: createForecastDate(1),
          kpIndex: Math.min(9, kpData.kpIndex + (Math.random() * 2 - 1)),
          solarFlares: {
            cFlares: Math.floor(Math.random() * 5),
            mFlares: Math.floor(Math.random() * 2),
            xFlares: Math.floor(Math.random() * 0.3)
          },
          solarWindSpeed: 400 + Math.floor(Math.random() * 100),
          cmeArrival: Math.random() > 0.8
        },
        {
          date: createForecastDate(2),
          kpIndex: Math.min(9, kpData.kpIndex + (Math.random() * 2 - 1)),
          solarFlares: {
            cFlares: Math.floor(Math.random() * 5),
            mFlares: Math.floor(Math.random() * 2),
            xFlares: Math.floor(Math.random() * 0.3)
          },
          solarWindSpeed: 400 + Math.floor(Math.random() * 100),
          cmeArrival: Math.random() > 0.8
        }
      ]
    };
    
    // Cache the forecast data
    await setCachedData(FORECAST_CACHE_KEY, forecastData, FORECAST_CACHE_TTL);
    
    return forecastData;
  } catch (error) {
    console.error('Error fetching forecast data:', error);
    throw error;
  }
};

/**
 * Creates a new alert object
 * @param {string} title Alert title
 * @param {string} description Alert description
 * @param {string} severity Alert severity from AlertSeverity
 * @param {string} category Alert category from AlertCategory
 * @param {Object} metadata Additional alert metadata
 * @returns {Object} Alert object
 */
export const createAlert = (title, description, severity, category, metadata = {}) => {
  return {
    id: generateAlertId(),
    timestamp: createISOTimestampIST(),
    title,
    description,
    severity,
    category,
    read: false,
    acknowledged: false,
    metadata
  };
};

/**
 * Determines alert severity based on solar event parameters
 * @param {string} eventType Type of solar event
 * @param {Object} eventParameters Parameters of the event
 * @returns {string} Alert severity from AlertSeverity
 */
export const determineAlertSeverity = (eventType, eventParameters) => {
  // Scientific models to determine the appropriate alert severity
  switch (eventType) {
    case 'cme':
      if (eventParameters.speed > 1500) return AlertSeverity.EXTREME;
      if (eventParameters.speed > 1000) return AlertSeverity.HIGH;
      if (eventParameters.speed > 700) return AlertSeverity.MEDIUM;
      return AlertSeverity.LOW;
      
    case 'solar_flare':
      if (eventParameters.class === 'X') return AlertSeverity.HIGH;
      if (eventParameters.class === 'M') return AlertSeverity.MEDIUM;
      return AlertSeverity.LOW;
      
    case 'solar_wind':
      if (eventParameters.speed > 800) return AlertSeverity.HIGH;
      if (eventParameters.speed > 600) return AlertSeverity.MEDIUM;
      return AlertSeverity.LOW;
      
    case 'geomagnetic':
      if (eventParameters.kpIndex >= 7) return AlertSeverity.EXTREME;
      if (eventParameters.kpIndex >= 5) return AlertSeverity.HIGH;
      if (eventParameters.kpIndex >= 4) return AlertSeverity.MEDIUM;
      return AlertSeverity.LOW;
      
    default:
      return AlertSeverity.LOW;
  }
};

/**
 * Formats an alert message for display
 * @param {Object} alert Alert object
 * @returns {string} Formatted alert message
 */
export const formatAlertMessage = (alert) => {
  // Format the alert message with appropriate details based on category
  
  const timestamp = new Date(alert.timestamp).toLocaleString('en-IN', { 
    timeZone: 'Asia/Kolkata'
  });
  
  switch (alert.category) {
    case AlertCategory.CME:
      return `CME ALERT [${alert.severity.toUpperCase()}]: ${alert.title}. Detected at ${timestamp}. ${alert.description}`;
      
    case AlertCategory.SOLAR_FLARE:
      return `SOLAR FLARE [${alert.severity.toUpperCase()}]: ${alert.title}. Detected at ${timestamp}. ${alert.description}`;
      
    case AlertCategory.SOLAR_WIND:
      return `SOLAR WIND ALERT [${alert.severity.toUpperCase()}]: ${alert.title}. Detected at ${timestamp}. ${alert.description}`;
      
    case AlertCategory.GEOMAGNETIC:
      return `GEOMAGNETIC ALERT [${alert.severity.toUpperCase()}]: ${alert.title}. Detected at ${timestamp}. ${alert.description}`;
      
    default:
      return `ALERT [${alert.severity.toUpperCase()}]: ${alert.title}. ${timestamp}. ${alert.description}`;
  }
};

/**
 * Determines if an alert should trigger a notification
 * @param {Object} alert Alert object
 * @param {Object} userPreferences User notification preferences
 * @returns {boolean} Whether notification should be sent
 */
export const shouldSendNotification = (alert, userPreferences = {}) => {
  // Default preferences if not specified
  const preferences = {
    minSeverity: AlertSeverity.MEDIUM,
    categories: Object.values(AlertCategory),
    quietHours: { start: 22, end: 6 },
    ...userPreferences
  };
  
  // Check severity threshold
  const severityLevels = Object.values(AlertSeverity);
  const alertSeverityIndex = severityLevels.indexOf(alert.severity);
  const minSeverityIndex = severityLevels.indexOf(preferences.minSeverity);
  
  if (alertSeverityIndex < minSeverityIndex) {
    return false;
  }
  
  // Check category filters
  if (!preferences.categories.includes(alert.category)) {
    return false;
  }
  
  // Check quiet hours (if not high or extreme severity)
  if (alert.severity !== AlertSeverity.HIGH && alert.severity !== AlertSeverity.EXTREME) {
    const currentHour = new Date().getHours();
    if (preferences.quietHours.start <= preferences.quietHours.end) {
      if (currentHour >= preferences.quietHours.start && currentHour < preferences.quietHours.end) {
        return false;
      }
    } else {
      // Handle case where quiet hours span midnight
      if (currentHour >= preferences.quietHours.start || currentHour < preferences.quietHours.end) {
        return false;
      }
    }
  }
  
  return true;
};

// Helper function to generate unique alert IDs
function generateAlertId() {
  return `alert-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/**
 * Determines the solar activity level based on Kp index
 * @param {number} kpIndex Kp index value (0-9)
 * @returns {string} Activity level description
 */
function determineSolarActivityLevel(kpIndex) {
  if (kpIndex < 2) return 'Low';
  if (kpIndex < 4) return 'Moderate';
  if (kpIndex < 6) return 'High';
  if (kpIndex < 8) return 'Severe';
  return 'Extreme';
}

/**
 * Calculates the probability of a geomagnetic storm
 * @param {number} kpIndex Current Kp index
 * @param {number} hours Hours in the future
 * @returns {number} Probability (0-100)
 */
function calculateStormProbability(kpIndex, hours) {
  // In a real implementation, this would use more sophisticated models
  // Basic model: higher Kp index means higher probability, decreasing with time
  const baseProb = (kpIndex / 9) * 100; // Convert to percentage
  const timeFactor = Math.max(0, 1 - (hours / 100)); // Probability decreases with time
  
  return Math.round(baseProb * timeFactor);
}

/**
 * Creates a date for forecast display
 * @param {number} daysFromNow Days from current date
 * @returns {string} Formatted date
 */
function createForecastDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  
  return date.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
}
