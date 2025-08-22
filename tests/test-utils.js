// test-utils.js
import React from 'react';
import { render } from '@testing-library/react';

// Custom render that includes global context providers
const customRender = (ui, options = {}) => {
  const AllProviders = ({ children }) => {
    return children;
    // Add any context providers here if needed:
    // return (
    //   <ThemeProvider>
    //     <AuthProvider>
    //       {children}
    //     </AuthProvider>
    //   </ThemeProvider>
    // );
  };
  
  return render(ui, { wrapper: AllProviders, ...options });
};

// Wait for some time - useful in tests that need to wait for async operations
const waitFor = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Create a mock response for fetch
const createFetchResponse = (data) => {
  return { 
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
    ok: true 
  };
};

// Re-export everything from testing-library
export * from '@testing-library/react';

// Override render method
export { customRender as render, waitFor, createFetchResponse };
