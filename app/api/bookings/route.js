import { NextRequest, NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const requestId = request.headers.get('X-Request-ID') || 
                     'req_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    const bookingData = await request.json();
    
   
    console.log('[API] Booking attempt', {
      requestId,
      timestamp: new Date().toISOString(),
      vertical: bookingData.vertical,
      ...(bookingData.vertical === 'salon' && {
        serviceId: bookingData.serviceId,
        providerId: bookingData.providerId,
      }),
      ...(bookingData.vertical === 'class' && {
        sessionId: bookingData.sessionId,
        classId: bookingData.classId,
      }),
      ...(bookingData.vertical === 'rental' && {
        itemId: bookingData.itemId,
        rentalId: bookingData.rentalId,
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
      }),
      customerEmail: bookingData.customerInfo?.email
    });
    
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    
    const bookingId = `book_${bookingData.vertical}_${Date.now()}`;
    
    const result = {
      success: true,
      bookingId,
      requestId,
      booking: {
        id: bookingId,
        vertical: bookingData.vertical,
        ...(bookingData.vertical === 'salon' && {
          serviceId: bookingData.serviceId,
          providerId: bookingData.providerId,
          datetime: bookingData.datetime,
        }),
        ...(bookingData.vertical === 'class' && {
          sessionId: bookingData.sessionId,
          classId: bookingData.classId,
          datetime: bookingData.datetime,
          seats: bookingData.seats,
        }),
        ...(bookingData.vertical === 'rental' && {
          itemId: bookingData.itemId,
          rentalId: bookingData.rentalId,
          startDate: bookingData.startDate,
          endDate: bookingData.endDate,
          nights: bookingData.nights,
        }),
        customer: {
          name: bookingData.customerInfo.name,
          email: bookingData.customerInfo.email,
          phone: bookingData.customerInfo.phone
        },
        status: 'confirmed',
        createdAt: new Date().toISOString()
      }
    };
    
    
    console.log('[API] Booking success', {
      requestId,
      bookingId,
      timestamp: new Date().toISOString(),
      vertical: bookingData.vertical
    });
    
    return NextResponse.json(result, {
      status: 201,
      headers: {
        'X-Request-ID': requestId,
        'Content-Type': 'application/json'
      }
    });
    
  } catch (error) {
    const requestId = request.headers.get('X-Request-ID') || generateRequestId();
    
    console.error('[API] Booking error', {
      requestId,
      timestamp: new Date().toISOString(),
      error: error.message,
      stack: error.stack
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create booking',
        requestId,
        details: error.message
      },
      {
        status: 500,
        headers: {
          'X-Request-ID': requestId
        }
      }
    );
  }
}

function generateRequestId() {
  return 'api_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}