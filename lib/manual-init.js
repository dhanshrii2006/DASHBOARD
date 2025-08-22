// Manual initialization script for development mode
import { initializeDataServices } from './init-services';

/**
 * Manually initialize data services in development mode
 * This is useful for testing and development without having 
 * services restart on every hot reload
 */
const manualInitialize = async () => {
  try {
    console.log('Manually initializing data services in development mode...');
    await initializeDataServices();
    console.log('Manual initialization complete');
  } catch (error) {
    console.error('Manual initialization failed:', error);
  }
};

// Export for use in CLI or from other scripts
export default manualInitialize;

// Allow direct execution
if (require.main === module) {
  manualInitialize();
}
