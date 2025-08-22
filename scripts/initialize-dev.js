// Development initialization script
// Run with: npm run init-dev

import { initializeDataServices } from '../lib/init-services';

// Self-executing async function
(async () => {
  try {
    console.log('Starting development initialization...');
    
    // Initialize data services
    await initializeDataServices();
    
    console.log('Development initialization complete');
    process.exit(0);
  } catch (error) {
    console.error('Development initialization failed:', error);
    process.exit(1);
  }
})();
