import React from 'react';
import { render, screen, waitFor, fireEvent } from '../../../tests/test-utils';
import '@testing-library/jest-dom';
import CMETracker from '@/components/DataVisualization/CMETracker';
import axios from 'axios';
import { act } from 'react-dom/test-utils';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('CMETracker Component', () => {
  const mockCMEEvents = {
    data: {
      events: [
        {
          id: 'CME-2023-05-15-001',
          start_time: '2023-05-15T10:00:00Z',
          speed: 800,
          width: 60,
          direction: 'Earth-directed',
          status: 'active',
          trajectory: [
            { time: '2023-05-15T10:00:00Z', distance: 0 },
            { time: '2023-05-15T12:00:00Z', distance: 1.6 },
            { time: '2023-05-15T14:00:00Z', distance: 3.2 }
          ]
        },
        {
          id: 'CME-2023-05-14-001',
          start_time: '2023-05-14T22:30:00Z',
          speed: 650,
          width: 45,
          direction: 'Side-directed',
          status: 'tracking',
          trajectory: [
            { time: '2023-05-14T22:30:00Z', distance: 0 },
            { time: '2023-05-15T00:30:00Z', distance: 1.3 },
            { time: '2023-05-15T02:30:00Z', distance: 2.6 },
            { time: '2023-05-15T04:30:00Z', distance: 3.9 }
          ]
        }
      ]
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', async () => {
    // Mock the API response with a delayed promise to ensure loading state is visible
    mockedAxios.get.mockImplementationOnce(() => 
      new Promise(resolve => {
        setTimeout(() => resolve(mockCMEEvents), 100);
      })
    );
    
    await act(async () => {
      render(<CMETracker />);
    });
    
    expect(screen.getByText(/Loading CME data/i)).toBeInTheDocument();
  });

  test('displays CME event data after successful API call', async () => {
    mockedAxios.get.mockResolvedValueOnce(mockCMEEvents);
    
    await act(async () => {
      render(<CMETracker />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading CME data/i)).not.toBeInTheDocument();
    });
    
    // Check for CME list
    expect(screen.getByText('Active CMEs')).toBeInTheDocument();
    
    // Use getAllByText for elements that might appear multiple times
    expect(screen.getAllByText('CME-2023-05-15-001').length).toBeGreaterThan(0);
    expect(screen.getAllByText('CME-2023-05-14-001').length).toBeGreaterThan(0);
    
    // Check for details of selected CME (first one by default)
    expect(screen.getByText(/Selected CME Details/i)).toBeInTheDocument();
    
    // Check for speed data - be more flexible with text content
    const speedTexts = screen.getAllByText(/800/);
    expect(speedTexts.length).toBeGreaterThan(0);
    
    // Check for width data
    const widthTexts = screen.getAllByText(/60/);
    expect(widthTexts.length).toBeGreaterThan(0);
    
    // Check for direction
    const directionTexts = screen.getAllByText(/Earth-directed/);
    expect(directionTexts.length).toBeGreaterThan(0);
    
    // Check for status
    const statusTexts = screen.getAllByText(/Active/i);
    expect(statusTexts.length).toBeGreaterThan(0);
    
    // Verify the API was called correctly
    expect(mockedAxios.get).toHaveBeenCalledWith('/api/cme-events');
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
  });

  test('allows selection of different CME events', async () => {
    mockedAxios.get.mockResolvedValueOnce(mockCMEEvents);
    
    await act(async () => {
      render(<CMETracker />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading CME data/i)).not.toBeInTheDocument();
    });
    
    // Find all elements containing the second CME's ID and click the first one
    const secondCmeElements = screen.getAllByText('CME-2023-05-14-001');
    await act(async () => {
      fireEvent.click(secondCmeElements[0]);
    });
    
    // Check if details updated to second CME - use more flexible text matching
    const speedTexts = screen.getAllByText(/650/);
    expect(speedTexts.length).toBeGreaterThan(0);
    
    const widthTexts = screen.getAllByText(/45/);
    expect(widthTexts.length).toBeGreaterThan(0);
    
    const directionTexts = screen.getAllByText(/Side-directed/);
    expect(directionTexts.length).toBeGreaterThan(0);
    
    const statusTexts = screen.getAllByText(/Tracking/i);
    expect(statusTexts.length).toBeGreaterThan(0);
  });

  test('displays error message when API call fails', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('Failed to fetch CME data'));
    
    await act(async () => {
      render(<CMETracker />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading CME data/i)).not.toBeInTheDocument();
    });
    
    // Check for error message with more flexible matching
    const errorTexts = screen.getAllByText(/Failed|Error|Unable to load/i);
    expect(errorTexts.length).toBeGreaterThan(0);
  });
});
