import { NextRequest, NextResponse } from 'next/server';

// The base URL for our Flask backend
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request) {
  try {
    // Forward the request headers (except host)
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'host') {
        headers.append(key, value);
      }
    });
    
    // Make the request to the Flask backend
    const response = await fetch(`${BACKEND_URL}/api/health`, {
      method: 'GET',
      headers
    });
    
    // Get the response data
    const data = await response.json();
    
    // Return the response
    return NextResponse.json(data, {
      status: response.status,
      headers: {
        'Cache-Control': 'public, max-age=30'  // Cache for 30 seconds
      }
    });
  } catch (error) {
    console.error('Error proxying request to health API:', error);
    
    // If backend is unreachable, return a degraded status
    return NextResponse.json(
      { 
        status: 'degraded',
        timestamp: new Date().toISOString(),
        message: 'Backend service unreachable',
        version: '1.0.0' 
      },
      { status: 503 }
    );
  }
}
