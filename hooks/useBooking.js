import { useState, useCallback, useEffect, useMemo } from 'react';
import { apiCall, log } from '../utils/observability';

export const useBooking = (config) => {
  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [selectedDateRange, setSelectedDateRange] = useState({ start: null, end: null });
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [bookingStep, setBookingStep] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  
  const flowSteps = useMemo(() => {
    return config?.layout?.flow || [];
  }, [config]);

  
  const validateConstraints = useCallback((selectedDateTime) => {
    if (!config?.constraints) return true;
    
    const now = new Date();
    const selectedTime = new Date(selectedDateTime);
    
    
    if (config.constraints.leadTimeMinutes) {
      const leadTimeMs = config.constraints.leadTimeMinutes * 60 * 1000;
      if (selectedTime.getTime() - now.getTime() < leadTimeMs) {
        throw new Error(`Booking requires at least ${config.constraints.leadTimeMinutes} minutes advance notice`);
      }
    }
    
    
    if (config.constraints.maxHorizonDays) {
      const maxHorizonMs = config.constraints.maxHorizonDays * 24 * 60 * 60 * 1000;
      if (selectedTime.getTime() - now.getTime() > maxHorizonMs) {
        throw new Error(`Bookings can only be made up to ${config.constraints.maxHorizonDays} days in advance`);
      }
    }
    
    
    if (!config.constraints.allowPast && selectedTime < now) {
      throw new Error('Past date bookings are not allowed');
    }
    
    return true;
  }, [config]);

  
  const loadAvailability = useCallback(async (forceRetry = false) => {
    if (!config) return;
    
    
    if (config.vertical === 'salon' && !selectedService) return;
    if (config.vertical === 'class' && !selectedService) return;
    if (config.vertical === 'rental' && (!selectedDateRange.start || !selectedDateRange.end)) return;
    
    setLoading(true);
    setError(null);
    
    try {
      let queryParams = new URLSearchParams();
      
      
      if (config.vertical === 'salon') {
        queryParams.append('serviceId', selectedService.id);
        if (selectedProvider) queryParams.append('providerId', selectedProvider.id);
        queryParams.append('start', new Date().toISOString());
        queryParams.append('end', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString());
      } else if (config.vertical === 'class') {
        queryParams.append('classId', selectedService.id);
        queryParams.append('start', new Date().toISOString());
        queryParams.append('end', new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString());
      } else if (config.vertical === 'rental') {
        queryParams.append('itemId', selectedService?.id || 'any');
        queryParams.append('startDate', selectedDateRange.start);
        queryParams.append('endDate', selectedDateRange.end);
      }
      
      const endpoint = `http://localhost:5050${config.availability.endpoint}?${queryParams.toString()}`;
      
      log('availability_request', { 
        vertical: config.vertical, 
        endpoint,
        retry: forceRetry ? retryCount + 1 : 0 
      });
      
      const data = await apiCall(endpoint);
      
      setAvailability(data.slots || data.sessions || data.availability || []);
      setRetryCount(0); 
      
      log('availability_loaded', { 
        vertical: config.vertical,
        count: (data.slots || data.sessions || data.availability || []).length 
      });
      
    } catch (err) {
      const currentRetry = forceRetry ? retryCount + 1 : retryCount;
      
      log('availability_error', { 
        error: err.message, 
        retryCount: currentRetry,
        vertical: config.vertical 
      }, 'error');
      
      
      if (currentRetry < 2 && (err.message.includes('fetch') || err.message.includes('500'))) {
        setRetryCount(currentRetry + 1);
        setTimeout(() => {
          loadAvailability(true);
        }, (currentRetry + 1) * 1000); 
        return;
      }
      
      setError(`Failed to load availability: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [config?.vertical, config?.availability?.endpoint, selectedService?.id, selectedProvider?.id, selectedDateRange.start, selectedDateRange.end, retryCount]);

  
  const bookAppointment = useCallback(async (customerInfo) => {
    if (!config) return;
    
    try {
      
      if (selectedTimeSlot) {
        validateConstraints(selectedTimeSlot);
      }
      
      log('booking_attempt', {
        vertical: config.vertical,
        service: selectedService?.id,
        provider: selectedProvider?.id,
        timeSlot: selectedTimeSlot,
        customer: { email: customerInfo.email }
      });
      
      const bookingData = {
        vertical: config.vertical,
        customerInfo,
        ...(selectedService && { serviceId: selectedService.id }),
        ...(selectedProvider && { providerId: selectedProvider.id }),
        ...(selectedTimeSlot && { timeSlot: selectedTimeSlot }),
        ...(selectedDateRange.start && { startDate: selectedDateRange.start }),
        ...(selectedDateRange.end && { endDate: selectedDateRange.end })
      };
      
      const result = await apiCall(`http://localhost:5050${config.booking.endpoint}`, {
        method: 'POST',
        body: JSON.stringify(bookingData)
      });
      
      log('booking_success', { 
        bookingId: result.bookingId || result.id,
        vertical: config.vertical 
      });
      
      return result;
    } catch (error) {
      log('booking_error', { 
        error: error.message,
        vertical: config.vertical 
      }, 'error');
      throw error;
    }
  }, [config, selectedService, selectedProvider, selectedTimeSlot, selectedDateRange, validateConstraints]);


  const nextStep = useCallback(() => {
    if (bookingStep < flowSteps.length - 1) {
      setBookingStep(bookingStep + 1);
      log('booking_step_next', { step: bookingStep + 1, flow: flowSteps[bookingStep + 1] });
    }
  }, [bookingStep, flowSteps]);

  const prevStep = useCallback(() => {
    if (bookingStep > 0) {
      setBookingStep(bookingStep - 1);
      log('booking_step_back', { step: bookingStep - 1, flow: flowSteps[bookingStep - 1] });
    }
  }, [bookingStep, flowSteps]);

  
  const resetBooking = useCallback(() => {
    setSelectedService(null);
    setSelectedProvider(null);
    setSelectedTimeSlot(null);
    setSelectedDateRange({ start: null, end: null });
    setAvailability([]);
    setError(null);
    setBookingStep(0);
    setRetryCount(0);
    log('booking_reset');
  }, []);

  return {
    
    selectedService,
    selectedProvider,
    selectedTimeSlot,
    selectedDateRange,
    availability,
    loading,
    error,
    bookingStep,
    flowSteps,
    retryCount,
    
    
    setSelectedService,
    setSelectedProvider,
    setSelectedTimeSlot,
    setSelectedDateRange,
    loadAvailability,
    bookAppointment,
    nextStep,
    prevStep,
    resetBooking
  };
};