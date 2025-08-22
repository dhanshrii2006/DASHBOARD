import React from 'react';
import { render, screen, waitFor } from '../../../tests/test-utils';
import '@testing-library/jest-dom';
import AlertsPanel from '@/components/Dashboard/AlertsPanel';
import axios from 'axios';
import { act } from 'react-dom/test-utils';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AlertsPanel Component', () => {
  const mockAlerts = {
    data: {
      alerts: [
        {
          id: '1',
          title: 'High Intensity CME Detected',
          message: 'A high-intensity CME has been detected. Expected Earth impact in 36-48 hours.',
          severity: 'high',
          timestamp: '2023-05-15T10:00:00Z',
          source: 'ASPEX',
          acknowledged: false
        },
        {
          id: '2',
          title: 'Elevated Proton Levels',
          message: 'Proton flux levels above normal thresholds detected.',
          severity: 'medium',
          timestamp: '2023-05-15T09:30:00Z',
          source: 'HEPS',
          acknowledged: false
        },
        {
          id: '3',
          title: 'Minor Solar Flare',
          message: 'A minor C-class solar flare detected in active region AR12345.',
          severity: 'low',
          timestamp: '2023-05-15T08:45:00Z',
          source: 'SUIT',
          acknowledged: true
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
        setTimeout(() => resolve(mockAlerts), 100);
      })
    );
    
    await act(async () => {
      render(<AlertsPanel />);
    });
    
    expect(screen.getByText(/Loading alerts/i)).toBeInTheDocument();
  });

  test('displays alerts after successful API call', async () => {
    mockedAxios.get.mockResolvedValueOnce(mockAlerts);
    
    await act(async () => {
      render(<AlertsPanel />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading alerts/i)).not.toBeInTheDocument();
    });
    
    // Check for alert counts
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
    
    // Check for alert titles
    expect(screen.getByText('High Intensity CME Detected')).toBeInTheDocument();
    expect(screen.getByText('Elevated Proton Levels')).toBeInTheDocument();
    expect(screen.getByText('Minor Solar Flare')).toBeInTheDocument();
    
    // Check for alert messages
    expect(screen.getByText(/A high-intensity CME has been detected/i)).toBeInTheDocument();
    expect(screen.getByText(/Proton flux levels above normal/i)).toBeInTheDocument();
    expect(screen.getByText(/A minor C-class solar flare/i)).toBeInTheDocument();
    
    // Verify the API was called correctly
    expect(mockedAxios.get).toHaveBeenCalledWith('/api/alerts');
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
  });

  test('displays error message when API call fails', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('Failed to fetch alerts'));
    
    await act(async () => {
      render(<AlertsPanel />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading alerts/i)).not.toBeInTheDocument();
    });
    
    expect(screen.getByText(/Failed to fetch alerts/i)).toBeInTheDocument();
  });
});
