import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import BookingClient from '../app/booking/booking-client-simple';
import { useBooking } from '../app/hooks/useBooking';


jest.mock('../app/hooks/useBooking', () => ({
  useBooking: jest.fn()
}));

const mockUseBooking = useBooking;

describe('BookingClient Component', () => {
  const mockConfig = {
    vertical: 'salon',
    branding: {
      name: 'Test Salon',
      theme: {
        primary: '#6E56CF',
        background: '#ffffff',
        text: '#111827'
      }
    },
    copy: {
      servicesLabel: 'Choose Service',
      providersLabel: 'Choose Stylist',
      timeLabel: 'Pick Time'
    },
    catalog: [
      {
        id: 'svc_haircut',
        name: 'Haircut',
        price: 30,
        durationMinutes: 45
      },
      {
        id: 'svc_color',
        name: 'Hair Color',
        price: 70,
        durationMinutes: 90
      }
    ],
    resources: [
      {
        id: 'prov_amy',
        name: 'Amy'
      },
      {
        id: 'prov_lee',
        name: 'Lee'
      }
    ]
  };

  const mockCreateBooking = jest.fn();

  beforeEach(() => {
    mockUseBooking.mockReturnValue({
      createBooking: mockCreateBooking,
      isLoading: false
    });
    mockCreateBooking.mockClear();
  });

  it('renders without crashing', () => {
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
    expect(screen.getByText('Choose Service')).toBeInTheDocument();
  });

  it('displays error message when error prop is provided', () => {
    const errorMessage = 'Failed to load salon config. Available verticals: salon, class, rental.';
    
    render(
      <BookingClient 
        config={null} 
        vertical="salon" 
        error={errorMessage} 
      />
    );
    
    expect(screen.getByText('Configuration Error')).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('displays loading state when config is null and no error', () => {
    render(
      <BookingClient 
        config={null} 
        vertical="salon" 
        error={null} 
      />
    );
    
    expect(screen.getByText('Loading configuration...')).toBeInTheDocument();
  });

  it('renders services from config', () => {
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
    expect(screen.getByText('Haircut')).toBeInTheDocument();
    expect(screen.getByText('Hair Color')).toBeInTheDocument();
    expect(screen.getByText('$30 • 45 min')).toBeInTheDocument();
    expect(screen.getByText('$70 • 90 min')).toBeInTheDocument();
  });

  it('shows time selection after service is selected', () => {
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
   
    expect(screen.queryByText('Pick Time')).not.toBeInTheDocument();
    
 
    fireEvent.click(screen.getByText('Haircut'));
    
 
    expect(screen.getByText('Pick Time')).toBeInTheDocument();
    expect(screen.getByText('9:00 AM')).toBeInTheDocument();
    expect(screen.getByText('10:00 AM')).toBeInTheDocument();
  });

  it('shows provider selection after service is selected', () => {
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
   
    fireEvent.click(screen.getByText('Haircut'));
    

    expect(screen.getByText('Choose Stylist')).toBeInTheDocument();
    expect(screen.getByText('Amy')).toBeInTheDocument();
    expect(screen.getByText('Lee')).toBeInTheDocument();
  });

  it('shows customer form after service and time are selected', () => {
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    

    fireEvent.click(screen.getByText('Haircut'));
    

    fireEvent.click(screen.getByText('9:00 AM'));
    
 
    expect(screen.getByText('Your Information')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name *')).toBeInTheDocument();
    expect(screen.getByLabelText('Email *')).toBeInTheDocument();
    expect(screen.getByLabelText('Phone Number *')).toBeInTheDocument();
  });

  it('handles booking submission correctly', async () => {
    mockCreateBooking.mockResolvedValueOnce({ success: true, bookingId: 12345 });
    
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
   
    fireEvent.click(screen.getByText('Haircut'));
    fireEvent.click(screen.getByText('9:00 AM'));
    
    
    fireEvent.change(screen.getByLabelText('Full Name *'), {
      target: { value: 'John Doe' }
    });
    fireEvent.change(screen.getByLabelText('Email *'), {
      target: { value: 'john@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Phone Number *'), {
      target: { value: '555-0123' }
    });
    
    
    fireEvent.click(screen.getByText('Book Now'));
    
    await waitFor(() => {
      expect(mockCreateBooking).toHaveBeenCalledWith({
        serviceId: 'svc_haircut',
        providerId: null,
        datetime: '9:00 AM',
        customerInfo: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '555-0123'
        },
        vertical: 'salon'
      });
    });
  });

  it('shows loading state during booking submission', async () => {
    mockUseBooking.mockReturnValue({
      createBooking: mockCreateBooking,
      isLoading: true
    });
    
    render(
      <BookingClient 
        config={mockConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
    
    fireEvent.click(screen.getByText('Haircut'));
    fireEvent.click(screen.getByText('9:00 AM'));
    
    
    expect(screen.getByText('Booking...')).toBeInTheDocument();
    expect(screen.getByText('Booking...')).toBeDisabled();
  });

  it('applies custom labels from config copy', () => {
    const customConfig = {
      ...mockConfig,
      copy: {
        servicesLabel: 'Select Treatment',
        providersLabel: 'Choose Therapist',
        timeLabel: 'Available Times'
      }
    };
    
    render(
      <BookingClient 
        config={customConfig} 
        vertical="salon" 
        error={null} 
      />
    );
    
    expect(screen.getByText('Select Treatment')).toBeInTheDocument();
    
    
    fireEvent.click(screen.getByText('Haircut'));
    
    expect(screen.getByText('Available Times')).toBeInTheDocument();
    expect(screen.getByText('Choose Therapist')).toBeInTheDocument();
  });
});