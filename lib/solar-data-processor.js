// Utility functions for processing solar data from Aditya-L1 instruments
import { Kafka } from 'kafkajs';
import { getCachedData, setCachedData, createISOTimestampIST } from './utils';

// Kafka configuration
const kafka = new Kafka({
  clientId: 'aditya-cme-tool',
  brokers: process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(',') : ['localhost:9092']
});

// Kafka consumer for ASPEX data (1-minute cadence)
const aspexConsumer = kafka.consumer({ groupId: 'aspex-consumer-group' });

// Cache keys
const ASPEX_CACHE_KEY = 'aspex-data';
const SUIT_CACHE_KEY = 'suit-data';
const ASPEX_CACHE_TTL = 3600; // 1 hour in seconds
const SUIT_CACHE_TTL = 3600; // 1 hour in seconds

/**
 * Initialize Kafka consumers and connect them
 * @returns {Promise<void>}
 */
export const initializeKafkaConsumers = async () => {
  try {
    await aspexConsumer.connect();
    await aspexConsumer.subscribe({ topic: 'aspex-data', fromBeginning: false });
    
    // Start consuming ASPEX data
    await aspexConsumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const data = JSON.parse(message.value.toString());
          await processAndCacheASPEXData(data);
        } catch (error) {
          console.error('Error processing ASPEX Kafka message:', error);
        }
      },
    });
    
    console.log('Kafka consumers initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Kafka consumers:', error);
    throw error;
  }
};

/**
 * Process and cache ASPEX data from Kafka
 * @param {Object} rawData Raw data from Kafka
 * @returns {Promise<void>}
 */
export const processAndCacheASPEXData = async (rawData) => {
  try {
    // Process the raw data
    const processedData = processASPEXData(rawData);
    
    // Get existing cached data or initialize new array
    let cachedData = await getCachedData(ASPEX_CACHE_KEY) || [];
    
    // Add new data point
    cachedData.push(processedData);
    
    // Keep only the last 24 hours of data (assuming 1-minute cadence = 1440 points)
    if (cachedData.length > 1440) {
      cachedData = cachedData.slice(-1440);
    }
    
    // Update the cache
    await setCachedData(ASPEX_CACHE_KEY, cachedData, ASPEX_CACHE_TTL);
  } catch (error) {
    console.error('Error processing and caching ASPEX data:', error);
    throw error;
  }
};

/**
 * Process and cache ASPEX data from Kafka
 * @param {Object} rawData Raw data from Kafka
 * @returns {Promise<void>}
 */
/**
 * Processes raw ASPEX data into usable format
 * @param {Object} rawData Raw data from ASPEX instrument
 * @returns {Object} Processed data object
 */
export const processASPEXData = (rawData) => {
  return {
    timestamp: rawData.timestamp || createISOTimestampIST(),
    speed: rawData.speed || 450, // km/s
    density: rawData.density || 5, // particles/cm³
    temperature: rawData.temperature || 100000, // K
    magneticField: {
      strength: rawData.magneticField?.strength || 5, // nT
      direction: rawData.magneticField?.direction || { x: 1, y: 0, z: 0 }
    },
    flux: {
      protons: rawData.flux?.protons || generateRandomFluxData(12),
      electrons: rawData.flux?.electrons || generateRandomFluxData(12),
      alphaParticles: rawData.flux?.alphaParticles || generateRandomFluxData(12)
    }
  };
};

/**
 * Get ASPEX data from cache
 * @param {string} timeframe Timeframe to fetch (e.g., '1h', '6h', '24h')
 * @returns {Promise<Array>} Array of ASPEX data points
 */
export const getASPEXData = async (timeframe = '24h') => {
  try {
    // Get all cached data
    const cachedData = await getCachedData(ASPEX_CACHE_KEY) || [];
    
    // Filter based on timeframe
    if (timeframe === '24h') {
      return cachedData; // All data (already limited to 24h in processAndCacheASPEXData)
    }
    
    // Calculate how many points to return based on timeframe
    const timeframeHours = parseInt(timeframe.replace('h', ''), 10);
    const pointsToReturn = timeframeHours * 60; // Assuming 1-minute cadence
    
    return cachedData.slice(-pointsToReturn);
  } catch (error) {
    console.error('Error retrieving ASPEX data:', error);
    return [];
  }
};

/**
 * Processes raw SUIT data into usable format
 * @param {Object} rawData Raw data from SUIT instrument
 * @returns {Object} Processed data object
 */
export const processSUITData = (rawData) => {
  // In a real implementation, this would process image data and metadata
  // from the SUIT instrument
  
  return {
    timestamp: rawData.timestamp || createISOTimestampIST(),
    imageUrl: rawData.imageUrl || '/suit-data/placeholder.png',
    metadata: {
      wavelength: rawData.metadata?.wavelength || '171 Å',
      resolution: rawData.metadata?.resolution || '4096x4096',
      exposureTime: rawData.metadata?.exposureTime || '2.0s',
      instrument: 'SUIT',
      quality: rawData.metadata?.quality || 0.95
    },
    regions: rawData.regions || []
  };
};

/**
 * Process and cache SUIT data
 * @param {Object} rawData Raw data from SUIT instrument
 * @returns {Promise<void>}
 */
export const processAndCacheSUITData = async (rawData) => {
  try {
    // Process the raw data
    const processedData = processSUITData(rawData);
    
    // Get existing cached data or initialize new array
    let cachedData = await getCachedData(SUIT_CACHE_KEY) || [];
    
    // Add new data point
    cachedData.push(processedData);
    
    // Keep only the last 100 images (assuming lower cadence for images)
    if (cachedData.length > 100) {
      cachedData = cachedData.slice(-100);
    }
    
    // Update the cache
    await setCachedData(SUIT_CACHE_KEY, cachedData, SUIT_CACHE_TTL);
  } catch (error) {
    console.error('Error processing and caching SUIT data:', error);
    throw error;
  }
};

/**
 * Get SUIT data from cache
 * @param {number} limit Number of images to retrieve (most recent)
 * @returns {Promise<Array>} Array of SUIT data points
 */
export const getSUITData = async (limit = 10) => {
  try {
    // Get all cached data
    const cachedData = await getCachedData(SUIT_CACHE_KEY) || [];
    
    // Return the most recent images
    return cachedData.slice(-limit);
  } catch (error) {
    console.error('Error retrieving SUIT data:', error);
    return [];
  }
// Helper function to generate random flux data for visualization
function generateRandomFluxData(length = 12) {
  const result = [];
  
  for (let i = 0; i < length; i++) {
    result.push(Math.floor(Math.random() * 100));
  }
  
  return result;
}

/**
 * Aggregates data from multiple instruments for comprehensive analysis
 * @param {Object} aspexData Processed ASPEX data
 * @param {Object} suitData Processed SUIT data
 * @returns {Object} Aggregated data object
 */
export const aggregateInstrumentData = (aspexData, suitData) => {
  // Combine data from different instruments for correlation analysis
  return {
    timestamp: createISOTimestampIST(),
    aspex: aspexData,
    suit: suitData,
    correlations: {
      solarWindSpeedToActiveRegions: Math.random(),
      particleFluxToCoronalHoles: Math.random(),
      magneticFieldToFilaments: Math.random()
    }
  };
};

/**
 * Generates a time series dataset of solar parameters
 * @param {string} startTime Start time for the time series (ISO string)
 * @param {string} endTime End time for the time series (ISO string)
 * @param {number} interval Interval between data points in minutes
 * @returns {Array} Array of time series data points
 */
export const generateTimeSeries = (startTime, endTime, interval = 5) => {
  const series = [];
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const step = interval * 60 * 1000;
  
  for (let time = start; time <= end; time += step) {
    series.push({
      timestamp: new Date(time).toISOString(),
      speed: 400 + Math.sin((time - start) / (6 * 60 * 60 * 1000)) * 100, // Sine wave pattern
      density: 5 + Math.cos((time - start) / (12 * 60 * 60 * 1000)) * 2,
      temperature: 100000 + Math.sin((time - start) / (8 * 60 * 60 * 1000)) * 20000
    });
  }
  
  return series;
};
      temperature: 100000 + Math.sin((time - start) / (8 * 60 * 60 * 1000)) * 20000
    });
  }
  
  return series;
};

// Helper function to generate random flux data for visualization
function generateRandomFluxData() {
  const energyLevels = 10;
  const timePoints = 12;
  const result = [];
  
  for (let i = 0; i < energyLevels; i++) {
    const energyBin = [];
    for (let j = 0; j < timePoints; j++) {
      energyBin.push(Math.exp(-(i / 2)) * Math.random() * 10);
    }
    result.push(energyBin);
  }
  
  return result;
}
