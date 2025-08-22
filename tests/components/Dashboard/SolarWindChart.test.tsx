import React from 'react';
import { render, screen, waitFor } from '../../../tests/test-utils';
import '@testing-library/jest-dom';
import SolarWindChart from '@/components/Dashboard/SolarWindChart';
import axios from 'axios';
import { act } from 'react-dom/test-utils';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('SolarWindChart Component', () => {
  const mockSolarWindData = {
    data: {
      data: [
        {
          timestamp: '2023-05-15T10:00:00Z',
          speed: 450,
          density: 5.2,
          temperature: 120000
        },
        {
          timestamp: '2023-05-15T11:00:00Z',
          speed: 470,
          density: 5.5,
          temperature: 125000
        }
      ]
    }
  };

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  test('renders loading state initially', async () => {
    // Mock the API response with a delayed promise to ensure loading state is visible
    mockedAxios.get.mockImplementationOnce(() => 
      new Promise(resolve => {
        setTimeout(() => resolve(mockSolarWindData), 100);
      })
    );
    
    await act(async () => {
      render(<SolarWindChart />);
    });
    
    // Check if loading indicator is shown
    expect(screen.getByText(/Loading solar wind data/i)).toBeInTheDocument();
  });

  test('displays solar wind data after successful API call', async () => {
    // Mock the API response
    mockedAxios.get.mockResolvedValueOnce(mockSolarWindData);
    
    await act(async () => {
      render(<SolarWindChart />);
    });
    
    // Wait for the component to update with data
    await waitFor(() => {
      expect(screen.queryByText(/Loading solar wind data/i)).not.toBeInTheDocument();
    });
    
    // Check for key data elements - be more flexible with text matching
    expect(screen.getByText(/Current Speed/i)).toBeInTheDocument();
    
    // Using getAllByText to be more flexible - some components might display the value multiple times
    const speedElements = screen.getAllByText(/470/);
    expect(speedElements.length).toBeGreaterThan(0);
    
    const densityElements = screen.getAllByText(/5\.5/);
    expect(densityElements.length).toBeGreaterThan(0);
    
    // Check if some temperature-related text exists
    const temperatureElements = screen.getAllByText(/1,25,000|125000/);
    expect(temperatureElements.length).toBeGreaterThan(0);
    
    // Verify the API was called correctly
    expect(mockedAxios.get).toHaveBeenCalledWith('/api/solar-data/aspex?timeframe=24h');
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
  });

  test('displays error message when API call fails', async () => {
    // Mock a failed API response
    mockedAxios.get.mockRejectedValueOnce(new Error('Failed to fetch data'));
    
    await act(async () => {
      render(<SolarWindChart />);
    });
    
    // Wait for the component to update with error
    await waitFor(() => {
      expect(screen.queryByText(/Loading solar wind data/i)).not.toBeInTheDocument();
    });
    
    // Check for error message - more flexible matching
    const errorElements = screen.getAllByText(/Error|Failed|Unable to load/i);
    expect(errorElements.length).toBeGreaterThan(0);
  });
});
