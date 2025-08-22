import { NextRequest, NextResponse } from 'next/server';

// The base URL for our Flask backend
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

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
    const response = await fetch(`${BACKEND_URL}/api/cme-detection/analyze`, {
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
    console.error('Error proxying POST request to cme-detection/analyze API:', error);
    return NextResponse.json(
      { error: 'Failed to analyze data' },
      { status: 500 }
    );
  }
}
