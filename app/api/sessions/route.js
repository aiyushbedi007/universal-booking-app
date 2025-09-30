import { NextRequest, NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    
    const classId = searchParams.get('classId');
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    
    const mockServerUrl = `http://localhost:5050/api/sessions?classId=${classId}&start=${start}&end=${end}`;
    
    const response = await fetch(mockServerUrl);
    const data = await response.json();
    
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
  } catch (error) {
    console.error('[API] Sessions error:', error);
    
    const fallbackData = {
      classId: request.nextUrl.searchParams.get('classId'),
      sessions: [
        {
          id: 'sess_fallback_1',
          classId: request.nextUrl.searchParams.get('classId'),
          start: new Date().toISOString(),
          end: new Date(Date.now() + 3600000).toISOString(),
          seatsTotal: 20,
          seatsBooked: 5
        }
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