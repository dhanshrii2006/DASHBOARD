// Utility functions for CME detection algorithms
import { Pool } from 'pg';
import { createISOTimestampIST } from './utils';

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/aditya_cme',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// CME table schema definition
const CME_TABLE = 'cme_events';
const CME_TABLE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ${CME_TABLE} (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    detection_method VARCHAR(50) NOT NULL,
    speed INTEGER,
    acceleration REAL,
    longitude REAL,
    latitude REAL,
    width REAL,
    position_angle REAL,
    flare_id VARCHAR(50),
    flare_class VARCHAR(10),
    flare_location VARCHAR(20),
    active_region VARCHAR(20),
    predicted_arrival_time TIMESTAMP WITH TIME ZONE,
    is_earth_directed BOOLEAN,
    confidence REAL,
    data JSON,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  )
`;

/**
 * Initialize the database connection and create tables if they don't exist
 * @returns {Promise<void>}
 */
export const initializeDatabase = async () => {
  try {
    const client = await pool.connect();
    try {
      await client.query(CME_TABLE_SCHEMA);
      console.log('Database initialized successfully');
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

/**
 * Analyzes SUIT image data to detect potential CMEs
 * @param {Object} imageData Image data from SUIT instrument
 * @returns {Object} Object containing detection results
 */
export const detectCMEFromImage = (imageData) => {
  // In a real implementation, this would use computer vision and ML algorithms
  // to detect CMEs from solar imagery
  
  // Placeholder implementation
  return {
    detected: Math.random() > 0.7, // 30% chance of detection for demo
    confidence: Math.random() * 0.5 + 0.5, // Random confidence between 0.5 and 1.0
    location: {
      longitude: Math.random() * 180 - 90,
      latitude: Math.random() * 180 - 90
    },
    speed: Math.floor(Math.random() * 1000) + 500, // Random speed between 500-1500 km/s
    width: Math.floor(Math.random() * 90) + 30, // Random width between 30-120 degrees
    isEarthDirected: Math.random() > 0.5, // 50% chance of being Earth-directed
    timestamp: createISOTimestampIST()
  };
};

/**
 * Saves a new CME event to the database
 * @param {Object} cmeData CME event data
 * @returns {Promise<Object>} Saved CME data with ID
 */
export const saveCMEEvent = async (cmeData) => {
  try {
    const client = await pool.connect();
    try {
      // Generate a unique ID for the CME event
      const cmeId = `CME${new Date().toISOString().replace(/[-:T.Z]/g, '').substring(0, 14)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      
      const query = `
        INSERT INTO ${CME_TABLE} (
          id, timestamp, detection_method, speed, acceleration,
          longitude, latitude, width, position_angle,
          flare_id, flare_class, flare_location, active_region,
          predicted_arrival_time, is_earth_directed, confidence, data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
      `;
      
      const params = [
        cmeId,
        new Date(cmeData.timestamp),
        cmeData.detectionMethod || 'SUIT-automated',
        cmeData.speed || null,
        cmeData.acceleration || null,
        cmeData.location?.longitude || null,
        cmeData.location?.latitude || null,
        cmeData.width || null,
        cmeData.positionAngle || null,
        cmeData.associatedEvents?.flare?.id || null,
        cmeData.associatedEvents?.flare?.class || null,
        cmeData.associatedEvents?.flare?.location || null,
        cmeData.associatedEvents?.flare?.activeRegion || null,
        cmeData.predictedArrivalTime ? new Date(cmeData.predictedArrivalTime) : null,
        cmeData.isEarthDirected || false,
        cmeData.confidence || 0.5,
        JSON.stringify(cmeData)
      ];
      
      const result = await client.query(query, params);
      return result.rows[0];
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error saving CME event:', error);
    throw error;
  }
};

/**
 * Retrieves CME events from the database
 * @param {Object} options Query options
 * @param {number} options.limit Maximum number of events to retrieve
 * @param {number} options.offset Offset for pagination
 * @param {string} options.startDate Start date for filtering (ISO string)
 * @param {string} options.endDate End date for filtering (ISO string)
 * @param {boolean} options.isEarthDirected Filter for Earth-directed CMEs
 * @returns {Promise<Array>} Array of CME events
 */
export const getCMEEvents = async (options = {}) => {
  const {
    limit = 20,
    offset = 0,
    startDate,
    endDate,
    isEarthDirected
  } = options;
  
  try {
    const client = await pool.connect();
    try {
      let query = `SELECT * FROM ${CME_TABLE} WHERE 1=1`;
      const params = [];
      let paramIndex = 1;
      
      if (startDate) {
        query += ` AND timestamp >= $${paramIndex}`;
        params.push(new Date(startDate));
        paramIndex++;
      }
      
      if (endDate) {
        query += ` AND timestamp <= $${paramIndex}`;
        params.push(new Date(endDate));
        paramIndex++;
      }
      
      if (isEarthDirected !== undefined) {
        query += ` AND is_earth_directed = $${paramIndex}`;
        params.push(isEarthDirected);
        paramIndex++;
      }
      
      query += ` ORDER BY timestamp DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);
      
      const result = await client.query(query, params);
      return result.rows;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error retrieving CME events:', error);
    throw error;
  }
};

/**
 * Retrieves a specific CME event by ID
 * @param {string} id CME event ID
 * @returns {Promise<Object|null>} CME event data or null if not found
 */
export const getCMEEventById = async (id) => {
  try {
    const client = await pool.connect();
    try {
      const query = `SELECT * FROM ${CME_TABLE} WHERE id = $1`;
      const result = await client.query(query, [id]);
      
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error retrieving CME event:', error);
    throw error;
  }
};
