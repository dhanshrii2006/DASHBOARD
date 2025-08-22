import { NextRequest, NextResponse } from 'next/server';
import { GET } from '@/app/api/solar-data/aspex/route';

// Mock fetch globally
global.fetch = jest.fn();

describe('Solar Data ASPEX API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  it('should return data from backend', async () => {
    // Mock the backend response
    const mockData = {
      data: [
        { timestamp: '2023-05-15T10:00:00Z', speed: 450, density: 5.2, temperature: 120000 }
      ],
      metadata: { source: 'ASPEX', units: { speed: 'km/s' } }
    };
    
    // Mock successful fetch
    global.fetch.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValueOnce(mockData),
      status: 200
    });
    
    // Create a mock request
    const request = new NextRequest(
      new URL('http://localhost:3000/api/solar-data/aspex?timeframe=24h')
    );
    
    // Call the API handler
    const response = await GET(request);
    const responseData = await response.json();
    
    // Verify the API handler worked correctly
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/solar-data/aspex?timeframe=24h'),
      expect.any(Object)
    );
    expect(response.status).toBe(200);
    expect(responseData).toEqual(mockData);
  });
  
  it('should handle errors properly', async () => {
    // Mock fetch error
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    
    // Create a mock request
    const request = new NextRequest(
      new URL('http://localhost:3000/api/solar-data/aspex?timeframe=24h')
    );
    
    // Call the API handler
    const response = await GET(request);
    const responseData = await response.json();
    
    // Verify error handling
    expect(response.status).toBe(500);
    expect(responseData).toEqual({ error: 'Failed to fetch data from backend' });
  });
});
