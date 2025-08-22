import React from 'react';
import { render, screen, waitFor } from '../../../tests/test-utils';
import '@testing-library/jest-dom';
import ParticleFluxChart from '@/components/DataVisualization/ParticleFluxChart';
import axios from 'axios';
import { act } from 'react-dom/test-utils';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ParticleFluxChart Component', () => {
  const mockParticleFluxData = {
    data: {
      data: [
        {
          timestamp: '2023-05-15T10:00:00Z',
          energy_level: 1,
          flux_value: 100
        },
        {
          timestamp: '2023-05-15T10:00:00Z',
          energy_level: 2,
          flux_value: 85
        },
        {
          timestamp: '2023-05-15T11:00:00Z',
          energy_level: 1,
          flux_value: 95
        },
        {
          timestamp: '2023-05-15T11:00:00Z',
          energy_level: 2,
          flux_value: 80
        }
      ],
      metadata: {
        energy_range: '10 keV - 10 MeV'
      }
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', async () => {
    // Mock the API response with a delayed promise to ensure loading state is visible
    mockedAxios.get.mockImplementationOnce(() => 
      new Promise(resolve => {
        setTimeout(() => resolve(mockParticleFluxData), 100);
      })
    );
    
    await act(async () => {
      render(<ParticleFluxChart />);
    });
    
    expect(screen.getByText(/Loading particle flux data/i)).toBeInTheDocument();
  });

  test('displays particle flux data after successful API call', async () => {
    mockedAxios.get.mockResolvedValueOnce(mockParticleFluxData);
    
    await act(async () => {
      render(<ParticleFluxChart />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading particle flux data/i)).not.toBeInTheDocument();
    });
    
    // Check for key elements in the component using more flexible matching
    const titleElement = screen.getAllByText(/Proton Flux/i);
    expect(titleElement.length).toBeGreaterThan(0);
    
    // Check for energy range - use getAllByText to be more flexible
    const energyElements = screen.getAllByText(/keV|MeV/i);
    expect(energyElements.length).toBeGreaterThan(0);
    
    // Check for axis labels
    const axisElements = screen.getAllByText(/Energy|Level|Time/i);
    expect(axisElements.length).toBeGreaterThan(0);
    
    // Verify the API was called correctly
    expect(mockedAxios.get).toHaveBeenCalledWith('/api/solar-data/aspex?type=particle_flux&timeframe=24h');
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
  });

  test('displays error message when API call fails', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('Failed to fetch data'));
    
    await act(async () => {
      render(<ParticleFluxChart />);
    });
    
    await waitFor(() => {
      expect(screen.queryByText(/Loading particle flux data/i)).not.toBeInTheDocument();
    });
    
    // Check for error message - use more flexible matching
    const errorElements = screen.getAllByText(/Error|Failed|Unable to load/i);
    expect(errorElements.length).toBeGreaterThan(0);
  });
});
