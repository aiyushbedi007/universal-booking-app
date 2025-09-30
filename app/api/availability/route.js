import { NextRequest, NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    
    const serviceId = searchParams.get('serviceId');
    const providerId = searchParams.get('providerId');
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    
    const mockServerUrl = `http://localhost:5050/api/availability?serviceId=${serviceId}&providerId=${providerId}&start=${start}&end=${end}`;
    
    const response = await fetch(mockServerUrl);
    const data = await response.json();
    
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
  } catch (error) {
    console.error('[API] Availability error:', error);
    
    const fallbackData = {
      serviceId: request.nextUrl.searchParams.get('serviceId'),
      providerId: request.nextUrl.searchParams.get('providerId'),
      slots: [
        { start: new Date().toISOString(), end: new Date(Date.now() + 3600000).toISOString(), available: true, capacityRemaining: 1 },
        { start: new Date(Date.now() + 3600000).toISOString(), end: new Date(Date.now() + 7200000).toISOString(), available: true, capacityRemaining: 1 }
      ]
    };
    
    return NextResponse.json(fallbackData, {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
}