import { NextRequest, NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    
    const itemId = searchParams.get('itemId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    const mockServerUrl = `http://localhost:5050/api/inventory?itemId=${itemId}&startDate=${startDate}&endDate=${endDate}`;
    
    const response = await fetch(mockServerUrl);
    const data = await response.json();
    
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
  } catch (error) {
    console.error('[API] Inventory error:', error);
    
    const fallbackData = {
      itemId: request.nextUrl.searchParams.get('itemId'),
      inventory: [
        { date: new Date().toISOString().slice(0, 10), availableCount: 5 },
        { date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), availableCount: 3 },
        { date: new Date(Date.now() + 172800000).toISOString().slice(0, 10), availableCount: 4 }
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