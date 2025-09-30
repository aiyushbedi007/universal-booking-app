import { render, screen, fireEvent } from '@testing-library/react';
import SessionSelector from '../components/SessionSelector';

const mockConfig = {
  vertical: 'class',
  copy: {
    sessionLabel: 'Select a session',
    seatsLeftLabel: 'seats left'
  },
  catalog: [
    {
      id: 'yoga101',
      name: 'Yoga 101',
      durationMinutes: 60,
      price: 15,
      seatsTotal: 20
    }
  ]
};

const mockSessions = [
  {
    id: 'yoga101_1',
    classId: 'yoga101',
    className: 'Yoga 101',
    startTime: '2023-10-01T09:00:00Z',
    endTime: '2023-10-01T10:00:00Z',
    seatsAvailable: 15,
    seatsTotal: 20,
    price: 15
  },
  {
    id: 'yoga101_2',
    classId: 'yoga101',
    className: 'Yoga 101',
    startTime: '2023-10-01T18:00:00Z',
    endTime: '2023-10-01T19:00:00Z',
    seatsAvailable: 0,
    seatsTotal: 20,
    price: 15
  }
];

describe('SessionSelector', () => {
  it('renders sessions correctly', () => {
    const mockOnSessionSelect = jest.fn();
    
    render(
      <SessionSelector
        config={mockConfig}
        sessions={mockSessions}
        selectedSession={null}
        onSessionSelect={mockOnSessionSelect}
        loading={false}
      />
    );
    
    expect(screen.getByText('Select a session')).toBeInTheDocument();
    expect(screen.getAllByText('Yoga 101')).toHaveLength(2);
    expect(screen.getByText('15 seats left')).toBeInTheDocument();
    expect(screen.getByText('Class Full')).toBeInTheDocument();
  });
  
  it('calls onSessionSelect when available session is clicked', () => {
    const mockOnSessionSelect = jest.fn();
    
    render(
      <SessionSelector
        config={mockConfig}
        sessions={mockSessions}
        selectedSession={null}
        onSessionSelect={mockOnSessionSelect}
        loading={false}
      />
    );
    
    const availableSession = screen.getByText('15 seats left').closest('.session-card');
    fireEvent.click(availableSession);
    
    expect(mockOnSessionSelect).toHaveBeenCalledWith(mockSessions[0]);
  });
  
  it('does not call onSessionSelect for full sessions', () => {
    const mockOnSessionSelect = jest.fn();
    
    render(
      <SessionSelector
        config={mockConfig}
        sessions={mockSessions}
        selectedSession={null}
        onSessionSelect={mockOnSessionSelect}
        loading={false}
      />
    );
    
    const fullSession = screen.getByText('Class Full').closest('.session-card');
    fireEvent.click(fullSession);
    
    expect(mockOnSessionSelect).not.toHaveBeenCalled();
  });
  
  it('shows loading state', () => {
    const mockOnSessionSelect = jest.fn();
    
    render(
      <SessionSelector
        config={mockConfig}
        sessions={[]}
        selectedSession={null}
        onSessionSelect={mockOnSessionSelect}
        loading={true}
      />
    );
    
    expect(screen.getByText('Loading available sessions...')).toBeInTheDocument();
  });
  
  it('handles keyboard navigation', () => {
    const mockOnSessionSelect = jest.fn();
    
    render(
      <SessionSelector
        config={mockConfig}
        sessions={mockSessions}
        selectedSession={null}
        onSessionSelect={mockOnSessionSelect}
        loading={false}
      />
    );
    
    const availableSession = screen.getByText('15 seats left').closest('.session-card');
    fireEvent.keyDown(availableSession, { key: 'Enter' });
    
    expect(mockOnSessionSelect).toHaveBeenCalledWith(mockSessions[0]);
  });
});