import { NextRequest, NextResponse } from 'next/server';

// The base URL for our Flask backend
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request) {
  try {
    // Forward the request query parameters
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    
    // Determine if this is a forecast request
    const isForecast = searchParams.has('forecast');
    const endpoint = isForecast ? '/api/alerts/forecast' : '/api/alerts';
    
    // Forward the request headers (except host)
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'host') {
        headers.append(key, value);
      }
    });
    
    // Make the request to the Flask backend
    const response = await fetch(`${BACKEND_URL}${endpoint}?${queryString}`, {
      method: 'GET',
      headers
    });
    
    // Get the response data
    const data = await response.json();
    
    // Return the response
    return NextResponse.json(data, {
      status: response.status,
      headers: {
        'Cache-Control': 'public, max-age=60'  // Cache for 1 minute
      }
    });
  } catch (error) {
    console.error('Error proxying request to alerts API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from backend' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    // Get the request body
    const body = await request.json();
    
    // Forward the request headers (except host)
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'host') {
        headers.append(key, value);
      }
    });
    headers.append('Content-Type', 'application/json');
    
    // Make the request to the Flask backend
    const response = await fetch(`${BACKEND_URL}/api/alerts`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    
    // Get the response data
    const data = await response.json();
    
    // Return the response
    return NextResponse.json(data, {
      status: response.status
    });
  } catch (error) {
    console.error('Error proxying POST request to alerts API:', error);
    return NextResponse.json(
      { error: 'Failed to send data to backend' },
      { status: 500 }
    );
  }
}
