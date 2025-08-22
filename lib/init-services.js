// Server-side initialization script for data services
import { initializeKafkaConsumers } from './solar-data-processor';
import { initializeDatabase } from './cme-detection';

/**
 * Initializes all data services
 * - Kafka consumers for streaming data
 * - Database connections and schemas
 * - External API connections
 */
export const initializeDataServices = async () => {
  try {
    console.log('Initializing data services...');
    
    // Initialize database
    await initializeDatabase();
    console.log('Database initialized successfully');
    
    // Initialize Kafka consumers
    await initializeKafkaConsumers();
    console.log('Kafka consumers initialized successfully');
    
    console.log('All data services initialized successfully');
  } catch (error) {
    console.error('Failed to initialize data services:', error);
    throw error;
  }
};

// Check if running in server context before initializing
if (typeof window === 'undefined') {
  // Don't initialize in development on every hot reload
  if (process.env.NODE_ENV === 'production') {
    initializeDataServices().catch(error => {
      console.error('Data services initialization failed:', error);
      // In production, you might want to implement retry logic or alert monitoring
    });
  } else {
    console.log('Skipping data services initialization in development mode');
    console.log('Use manual initialization during development');
  }
}
