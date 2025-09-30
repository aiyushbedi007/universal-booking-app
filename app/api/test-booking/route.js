import { NextRequest, NextResponse } from 'next/server'

export async function POST(request) {
  try {
    
    const requestId = request.headers.get('x-request-id') || 'no-request-id';
    const body = await request.json();
    
    
    console.log(`[BOOKING-API] POST ${request.url}`, {
      requestId,
      body,
      timestamp: new Date().toISOString()
    });

    
    const { vertical, customerInfo, serviceId, providerId, timeSlot, startDate, endDate } = body;
    
    
    if (Math.random() < 0.1) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          message: 'Selected time slot is no longer available'
        },
        { status: 400 }
      );
    }
    
      
    if (Math.random() < 0.05) {
      return NextResponse.json(
        {
          error: 'Internal server error',
          message: 'Booking service temporarily unavailable'
        },
        { status: 500 }
      );
    }
    
    
    const delay = Math.random() * 1000 + 500; 
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    const bookingId = `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return NextResponse.json({
      success: true,
      bookingId,
      vertical,
      customerInfo,
      serviceId,
      providerId,
      timeSlot,
      startDate,
      endDate,
      confirmationCode: bookingId.toUpperCase(),
      createdAt: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[BOOKING-API] Error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error.message
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405, headers: { Allow: 'POST' } }
  );
}