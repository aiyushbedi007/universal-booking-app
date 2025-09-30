import { renderHook, act } from '@testing-library/react';
import { useBooking } from '../hooks/useBooking';


jest.mock('../utils/observability', () => ({
  log: jest.fn(),
  apiCall: jest.fn()
}));

const mockConfig = {
  vertical: 'salon',
  layout: {
    flow: ['service', 'provider', 'timeslot']
  },
  constraints: {
    leadTimeMinutes: 60,
    maxHorizonDays: 30,
    allowPast: false
  },
  availability: {
    endpoint: '/api/availability'
  },
  booking: {
    endpoint: '/api/book'
  }
};

describe('useBooking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useBooking(mockConfig));

    expect(result.current.selectedService).toBeNull();
    expect(result.current.selectedProvider).toBeNull();
    expect(result.current.selectedTimeSlot).toBeNull();
    expect(result.current.selectedDateRange).toEqual({ start: null, end: null });
    expect(result.current.availability).toEqual([]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.bookingStep).toBe(0);
    expect(result.current.flowSteps).toEqual(['service', 'provider', 'timeslot']);
  });

  it('updates selected service correctly', () => {
    const { result } = renderHook(() => useBooking(mockConfig));
    const mockService = { id: 'svc_haircut', name: 'Haircut' };

    act(() => {
      result.current.setSelectedService(mockService);
    });

    expect(result.current.selectedService).toEqual(mockService);
  });

  it('navigates booking steps correctly', () => {
    const { result } = renderHook(() => useBooking(mockConfig));

    act(() => {
      result.current.nextStep();
    });

    expect(result.current.bookingStep).toBe(1);

    act(() => {
      result.current.prevStep();
    });

    expect(result.current.bookingStep).toBe(0);
  });

  it('resets booking state correctly', () => {
    const { result } = renderHook(() => useBooking(mockConfig));
    const mockService = { id: 'svc_haircut', name: 'Haircut' };

    act(() => {
      result.current.setSelectedService(mockService);
      result.current.nextStep();
    });

    expect(result.current.selectedService).toEqual(mockService);
    expect(result.current.bookingStep).toBe(1);

    act(() => {
      result.current.resetBooking();
    });

    expect(result.current.selectedService).toBeNull();
    expect(result.current.bookingStep).toBe(0);
  });

  it('handles flow steps from config', () => {
    const customConfig = {
      ...mockConfig,
      layout: {
        flow: ['session']
      }
    };

    const { result } = renderHook(() => useBooking(customConfig));
    expect(result.current.flowSteps).toEqual(['session']);
  });
});