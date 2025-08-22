import React from 'react';
import { render, screen } from '../../../tests/test-utils';
import '@testing-library/jest-dom';
import CMEDetector from '@/components/Dashboard/CMEDetector';
import { act } from 'react-dom/test-utils';

describe('CMEDetector Component', () => {
  test('renders CME detection status correctly', async () => {
    await act(async () => {
      render(<CMEDetector />);
    });
    
    // Check if the status message is displayed
    expect(screen.getByText('CME Detection Status:')).toBeInTheDocument();
    expect(screen.getByText('No active CMEs detected')).toBeInTheDocument();
  });
  
  test('displays the solar imagery section', async () => {
    await act(async () => {
      render(<CMEDetector />);
    });
    
    // Check if the solar imagery section is displayed
    expect(screen.getByText('SUIT Instrument Solar Imagery (Latest)')).toBeInTheDocument();
  });
  
  test('renders the historical detection section', async () => {
    await act(async () => {
      render(<CMEDetector />);
    });
    
    // Check if the historical detection section is displayed
    expect(screen.getByText(/Recent Activity/i)).toBeInTheDocument();
  });
});
