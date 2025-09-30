import { render, screen, fireEvent } from '@testing-library/react'
import ServiceSelector from '../components/ServiceSelector'

const mockConfig = {
  copy: {
    servicesLabel: 'Choose a service'
  }
}

const mockServices = [
  {
    id: 'svc_haircut',
    name: 'Haircut',
    durationMinutes: 45,
    price: 30
  },
  {
    id: 'svc_color',
    name: 'Hair Color',
    durationMinutes: 90,
    price: 70
  }
]

describe('ServiceSelector', () => {
  it('renders services correctly', () => {
    const mockOnServiceSelect = jest.fn()
    
    render(
      <ServiceSelector
        config={mockConfig}
        services={mockServices}
        selectedService={null}
        onServiceSelect={mockOnServiceSelect}
      />
    )
    
    expect(screen.getByText('Choose a service')).toBeInTheDocument()
    expect(screen.getByText('Haircut')).toBeInTheDocument()
    expect(screen.getByText('Hair Color')).toBeInTheDocument()
    expect(screen.getByText('45 minutes')).toBeInTheDocument()
    expect(screen.getByText('$30')).toBeInTheDocument()
  })
  
  it('calls onServiceSelect when service is clicked', () => {
    const mockOnServiceSelect = jest.fn()
    
    render(
      <ServiceSelector
        config={mockConfig}
        services={mockServices}
        selectedService={null}
        onServiceSelect={mockOnServiceSelect}
      />
    )
    
    fireEvent.click(screen.getByText('Haircut'))
    expect(mockOnServiceSelect).toHaveBeenCalledWith(mockServices[0])
  })
  
  it('handles keyboard navigation', () => {
    const mockOnServiceSelect = jest.fn()
    
    render(
      <ServiceSelector
        config={mockConfig}
        services={mockServices}
        selectedService={null}
        onServiceSelect={mockOnServiceSelect}
      />
    )
    
    const haircutCard = screen.getByText('Haircut').closest('.service-card')
    fireEvent.keyDown(haircutCard, { key: 'Enter' })
    expect(mockOnServiceSelect).toHaveBeenCalledWith(mockServices[0])
  })
  
  it('shows selected state correctly', () => {
    const mockOnServiceSelect = jest.fn()
    
    render(
      <ServiceSelector
        config={mockConfig}
        services={mockServices}
        selectedService={mockServices[0]}
        onServiceSelect={mockOnServiceSelect}
      />
    )
    
    const haircutCard = screen.getByText('Haircut').closest('.service-card')
    expect(haircutCard).toHaveClass('selected')
  })
})