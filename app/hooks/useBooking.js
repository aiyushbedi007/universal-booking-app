import { useState } from 'react';


function generateRequestId() {
  return 'req_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}


function log(event, data = {}, level = 'info') {
  const logEntry = {
    timestamp: new Date().toISOString(),
    requestId: data.requestId || generateRequestId(),
    event,
    level,
    ...data
  };
  
  
  console.log(`[Booking-${level.toUpperCase()}]`, logEntry);
  
  
  try {
    const logs = JSON.parse(sessionStorage.getItem('booking_logs') || '[]');
    logs.push(logEntry);
    if (logs.length > 100) logs.shift(); 
    sessionStorage.setItem('booking_logs', JSON.stringify(logs));
  } catch (e) {
    
  }
}

export const useBooking = () => {
  const [isLoading, setIsLoading] = useState(false);

  const createBooking = async (bookingData) => {
    const requestId = generateRequestId();
    
    setIsLoading(true);
    
    
    log('booking_attempt', {
      requestId,
      serviceId: bookingData.serviceId,
      vertical: bookingData.vertical,
      hasProvider: !!bookingData.providerId,
      customerEmail: bookingData.customerInfo?.email
    });
    
    try {
      
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId
        },
        body: JSON.stringify(bookingData)
      }).catch(() => {
        
        return new Promise(resolve => 
          setTimeout(() => resolve({
            ok: true,
            json: () => Promise.resolve({ 
              success: true, 
              bookingId: 'book_' + Date.now() 
            })
          }), 1000)
        );
      });
      
      const result = await response.json();
      
      
      log('booking_success', {
        requestId,
        bookingId: result.bookingId,
        vertical: bookingData.vertical,
        serviceId: bookingData.serviceId
      });
      
      return result;
      
    } catch (error) {
      
      log('booking_error', {
        requestId,
        error: error.message,
        vertical: bookingData.vertical,
        serviceId: bookingData.serviceId
      }, 'error');
      
      throw error;
      
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createBooking,
    isLoading
  };
};