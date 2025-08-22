import { NextRequest, NextResponse } from 'next/server';

// The base URL for our Flask backend
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request) {
  try {
    // Forward the request query parameters
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    
    // Forward the request headers (except host)
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'host') {
        headers.append(key, value);
      }
    });
    
    // Make the request to the Flask backend
    const response = await fetch(`${BACKEND_URL}/api/solar-data/suit/png?${queryString}`, {
      method: 'GET',
      headers
    });
    
    // Get the response data
    const data = await response.json();
    
    // Return the response
    return NextResponse.json(data, {
      status: response.status,
      headers: {
        'Cache-Control': 'public, max-age=3600'  // Cache for 1 hour (static image URLs)
      }
    });
  } catch (error) {
    console.error('Error proxying request to solar-data/suit/png API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from backend' },
      { status: 500 }
    );
  }
}
