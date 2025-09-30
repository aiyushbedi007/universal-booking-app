'use client'

import React, { useState } from 'react'
import { useBooking } from '../hooks/useBooking'

export default function BookingClient({ config, vertical, error }) {
  // Universal state for all verticals
  const [selectedService, setSelectedService] = useState(null)
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [selectedSession, setSelectedSession] = useState(null)
  const [selectedDateRange, setSelectedDateRange] = useState({ start: '', end: '' })
  const [selectedItem, setSelectedItem] = useState(null)
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null)
  const [customerInfo, setCustomerInfo] = useState({ name: '', email: '', phone: '' })
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [availableItems, setAvailableItems] = useState([])
  const [availableTimeSlots, setAvailableTimeSlots] = useState([])
  const [availableSessions, setAvailableSessions] = useState([])
  const [loadingInventory, setLoadingInventory] = useState(false)
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [loadingSessions, setLoadingSessions] = useState(false)
  const [selectedClass, setSelectedClass] = useState(null)
  const [classSessionsMap, setClassSessionsMap] = useState({})
  const [slotsPage, setSlotsPage] = useState(0)
  const [showAllSlots, setShowAllSlots] = useState(false)
  
  const { createBooking, isLoading } = useBooking()

  const fetchInventory = async (startDate, endDate) => {
    if (!startDate || !endDate || config?.vertical !== 'rental') return
    
    setLoadingInventory(true)
    try {
      const catalogItems = config?.catalog?.filter(item => item.type === 'rental') || []
      const itemsWithAvailability = []
      
      for (const item of catalogItems) {
        const response = await fetch(`/api/inventory?itemId=${item.id}&startDate=${startDate}&endDate=${endDate}`)
        const data = await response.json()
        
        const minAvailability = data.inventory.reduce((min, day) => 
          Math.min(min, day.availableCount), 
          item.inventory
        )
        
        itemsWithAvailability.push({
          ...item,
          availableCount: minAvailability
        })
      }
      
      setAvailableItems(itemsWithAvailability)
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
      setAvailableItems(config?.catalog?.filter(item => item.type === 'rental') || [])
    } finally {
      setLoadingInventory(false)
    }
  }

  const fetchAvailability = async (serviceId, providerId) => {
    if (!serviceId || !providerId || config?.vertical !== 'salon') return
    
    setLoadingAvailability(true)
    try {
      const start = new Date().toISOString()
      const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() 
      
      const response = await fetch(`/api/availability?serviceId=${serviceId}&providerId=${providerId}&start=${start}&end=${end}`)
      const data = await response.json()
      
      setAvailableTimeSlots(data.slots || [])
    } catch (error) {
      console.error('Failed to fetch availability:', error)
      setAvailableTimeSlots([])
    } finally {
      setLoadingAvailability(false)
    }
  }

  const fetchSessions = async () => {
    if (config?.vertical !== 'class') return
    
    setLoadingSessions(true)
    try {
      const start = new Date().toISOString()
      const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // Next 7 days
      
      const catalogItems = config?.catalog?.filter(item => item.type === 'class') || []
      const sessionsMap = {}
      
      for (const classItem of catalogItems) {
        const response = await fetch(`/api/sessions?classId=${classItem.id}&start=${start}&end=${end}`)
        const data = await response.json()
        
        const sessionsWithDetails = data.sessions.map(session => ({
          ...session,
          name: classItem.name,
          price: classItem.price,
          availableSeats: session.seatsTotal - session.seatsBooked
        }))
        
        sessionsMap[classItem.id] = sessionsWithDetails
      }
      
      setClassSessionsMap(sessionsMap)
    } catch (error) {
      console.error('Failed to fetch sessions:', error)
      setClassSessionsMap({})
    } finally {
      setLoadingSessions(false)
    }
  }

  React.useEffect(() => {
    if (config?.vertical === 'class') {
      fetchSessions()
    }
  }, [config])

  // Reset pagination when time slots change
  React.useEffect(() => {
    setSlotsPage(0)
    setShowAllSlots(false)
  }, [availableTimeSlots])

  const handleBookingSubmit = async (e) => {
    e.preventDefault()
    
    if (config?.vertical === 'salon' && (!selectedService || !selectedTimeSlot)) {
      setErrorMessage('Please select a service and time slot')
      setShowErrorModal(true)
      return
    }
    
    if (config?.vertical === 'class' && !selectedSession) {
      setErrorMessage('Please select a class session')
      setShowErrorModal(true)
      return
    }
    
    if (config?.vertical === 'rental' && (!selectedItem || !selectedDateRange.start || !selectedDateRange.end)) {
      setErrorMessage('Please select dates and item')
      setShowErrorModal(true)
      return
    }

    // Build booking data based on vertical
    let bookingData = {
      customerInfo,
      vertical: config?.vertical
    }

    if (config?.vertical === 'salon') {
      bookingData = {
        ...bookingData,
        serviceId: selectedService.id,
        providerId: selectedProvider?.id,
        datetime: selectedTimeSlot
      }
    } else if (config?.vertical === 'class') {
      bookingData = {
        ...bookingData,
        sessionId: selectedSession.id,
        classId: selectedSession.classId,
        datetime: selectedSession.start,
        seats: 1
      }
    } else if (config?.vertical === 'rental') {
      bookingData = {
        ...bookingData,
        itemId: selectedItem.id,
        rentalId: selectedItem.id,
        startDate: selectedDateRange.start,
        endDate: selectedDateRange.end,
        nights: Math.ceil((new Date(selectedDateRange.end) - new Date(selectedDateRange.start)) / (1000 * 60 * 60 * 24))
      }
    }

    try {
      await createBooking(bookingData)
      setShowSuccessModal(true)
      
      // Reset form
      setSelectedService(null)
      setSelectedProvider(null)
      setSelectedSession(null)
      setSelectedClass(null)
      setSelectedDateRange({ start: '', end: '' })
      setSelectedItem(null)
      setSelectedTimeSlot(null)
      setCustomerInfo({ name: '', email: '', phone: '' })
    } catch (error) {
      setErrorMessage('Failed to create booking. Please try again.')
      setShowErrorModal(true)
    }
  }

  const getCurrentStepIndex = () => {
    if (!config?.layout?.flow) return 0
    
    const flow = config.layout.flow
    
    for (let i = 0; i < flow.length; i++) {
      const step = flow[i]
      
      if (step === 'service' && !selectedService) return i
      if (step === 'provider' && !selectedProvider) return i
      if (step === 'timeslot' && !selectedTimeSlot) return i
      if (step === 'session' && !selectedSession) return i
      if (step === 'dateRange' && (!selectedDateRange.start || !selectedDateRange.end)) return i
      if (step === 'item' && !selectedItem) return i
    }
    
    return flow.length 
  }

  const canProceedToNext = () => {
    const currentStep = config?.layout?.flow?.[getCurrentStepIndex()]
    
    if (currentStep === 'service') return selectedService
    if (currentStep === 'provider') return selectedProvider
    if (currentStep === 'timeslot') return selectedTimeSlot
    if (currentStep === 'session') return selectedSession
    if (currentStep === 'dateRange') return selectedDateRange.start && selectedDateRange.end
    if (currentStep === 'item') return selectedItem
    
    return false
  }

  const ServiceSelection = () => (
    <div className="step-container">
      <h3>{config?.copy?.servicesLabel || 'Select Service'}</h3>
      <div className="options-grid">
        {config?.catalog?.filter(item => item.type === 'service')?.map(service => (
          <button
            key={service.id}
            className={`option-button ${selectedService?.id === service.id ? 'selected' : ''}`}
            onClick={() => {
              setSelectedService(service)
              // Clear downstream selections when service changes
              setSelectedProvider(null)
              setSelectedTimeSlot(null)
              setAvailableTimeSlots([])
            }}
          >
            <div>
              <h4>{service.name}</h4>
              <p>{service.durationMinutes} minutes</p>
              <p className="price">${service.price}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )

  const ProviderSelection = () => (
    <div className="step-container">
      <h3>{config?.copy?.providersLabel || 'Select Provider'}</h3>
      <div className="options-grid">
        {config?.resources?.filter(resource => resource.kind === 'provider')?.map(provider => (
          <button
            key={provider.id}
            className={`option-button ${selectedProvider?.id === provider.id ? 'selected' : ''}`}
            onClick={async () => {
              setSelectedProvider(provider)
              setSelectedTimeSlot(null)
              if (selectedService) {
                await fetchAvailability(selectedService.id, provider.id)
              }
            }}
          >
            <div>
              <h4>{provider.name}</h4>
              <p>Available Provider</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )

  const TimeSlotSelection = () => {
    if (loadingAvailability) {
      return (
        <div className="step-container">
          <h3>{config?.copy?.timeLabel || 'Select Time'}</h3>
          <div className="loading-message">
            <p>Loading available time slots...</p>
          </div>
        </div>
      )
    }

    const availableSlots = availableTimeSlots.filter(slot => slot.available)
    const SLOTS_PER_PAGE = 24 // Show 24 slots per page (one day's worth)
    
    let displaySlots = availableSlots
    let showPagination = false
    
    if (!showAllSlots && availableSlots.length > SLOTS_PER_PAGE) {
      const startIndex = slotsPage * SLOTS_PER_PAGE
      displaySlots = availableSlots.slice(startIndex, startIndex + SLOTS_PER_PAGE)
      showPagination = true
    }

    return (
      <div className="step-container">
        <h3>{config?.copy?.timeLabel || 'Select Time'}</h3>
        
        {availableSlots.length > SLOTS_PER_PAGE && (
          <div className="slots-controls">
            <p className="slots-info">
              {availableSlots.length} available slots 
              {!showAllSlots && ` (showing ${displaySlots.length})`}
            </p>
            
            {!showAllSlots && showPagination && (
              <div className="pagination-controls">
                <button 
                  className="pagination-btn"
                  onClick={() => setSlotsPage(prev => Math.max(0, prev - 1))}
                  disabled={slotsPage === 0}
                >
                  ← Previous Day
                </button>
                <span className="page-indicator">
                  Day {slotsPage + 1} of {Math.ceil(availableSlots.length / SLOTS_PER_PAGE)}
                </span>
                <button 
                  className="pagination-btn"
                  onClick={() => setSlotsPage(prev => 
                    Math.min(Math.ceil(availableSlots.length / SLOTS_PER_PAGE) - 1, prev + 1)
                  )}
                  disabled={slotsPage >= Math.ceil(availableSlots.length / SLOTS_PER_PAGE) - 1}
                >
                  Next Day →
                </button>
              </div>
            )}
            
            <button 
              className="show-all-btn"
              onClick={() => setShowAllSlots(!showAllSlots)}
            >
              {showAllSlots ? 'Show by Day' : 'Show All Slots'}
            </button>
          </div>
        )}
        
        <div className={`time-slots ${showAllSlots ? 'show-all' : ''}`}>
          {displaySlots.map(slot => (
            <button
              key={slot.start}
              className={`time-button ${selectedTimeSlot === slot.start ? 'selected' : ''}`}
              onClick={() => setSelectedTimeSlot(slot.start)}
            >
              <div className="slot-time">
                {new Date(slot.start).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </div>
              <div className="slot-date">
                {new Date(slot.start).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                })}
              </div>
            </button>
          ))}
        </div>
        
        {availableSlots.length === 0 && !loadingAvailability && (
          <p className="no-availability">No available time slots. Please select a different service or provider.</p>
        )}
      </div>
    )
  }

  const SessionSelection = () => {
    if (loadingSessions) {
      return (
        <div className="step-container">
          <h3>{config?.copy?.sessionLabel || 'Select Class Session'}</h3>
          <div className="loading-message">
            <p>Loading available classes...</p>
          </div>
        </div>
      )
    }

    // If no class is selected, show class selection
    if (!selectedClass) {
      const catalogItems = config?.catalog?.filter(item => item.type === 'class') || []
      
      return (
        <div className="step-container">
          <h3>Select Class</h3>
          <div className="options-grid">
            {catalogItems.map(classItem => {
              const sessions = classSessionsMap[classItem.id] || []
              const totalAvailableSeats = sessions.reduce((sum, session) => sum + session.availableSeats, 0)
              const totalSessions = sessions.length
              
              return (
                <button
                  key={classItem.id}
                  className={`option-button ${totalAvailableSeats === 0 ? 'disabled' : ''}`}
                  onClick={() => totalAvailableSeats > 0 && setSelectedClass(classItem)}
                  disabled={totalAvailableSeats === 0}
                >
                  <div>
                    <h4>{classItem.name}</h4>
                    <p>{classItem.durationMinutes} minutes</p>
                    <p className="price">${classItem.price} per session</p>
                    <p className="sessions-info">
                      {totalSessions > 0 
                        ? `${totalSessions} sessions available`
                        : 'No sessions available'
                      }
                    </p>
                    {totalAvailableSeats > 0 && (
                      <p className="seats">{totalAvailableSeats} total seats available</p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )
    }

    // If class is selected, show sessions for that class
    const sessions = classSessionsMap[selectedClass.id] || []
    
    return (
      <div className="step-container">
        <div className="class-header">
          <button 
            className="back-button"
            onClick={() => {
              setSelectedClass(null)
              setSelectedSession(null)
            }}
          >
            ← Back to Classes
          </button>
          <h3>{selectedClass.name} - Select Session</h3>
        </div>
        <div className="options-grid">
          {sessions.map(session => (
            <button
              key={session.id}
              className={`option-button ${selectedSession?.id === session.id ? 'selected' : ''} ${session.availableSeats === 0 ? 'disabled' : ''}`}
              onClick={() => session.availableSeats > 0 && setSelectedSession(session)}
              disabled={session.availableSeats === 0}
            >
              <div>
                <h4>{new Date(session.start).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric'
                })}</h4>
                <p>{new Date(session.start).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })} - {new Date(session.end).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}</p>
                <p className="seats">
                  {session.availableSeats > 0 
                    ? `${session.availableSeats}/${session.seatsTotal} ${config?.copy?.seatsLeftLabel || 'seats available'}`
                    : 'Fully booked'
                  }
                </p>
                <p className="price">${session.price}</p>
              </div>
            </button>
          ))}
        </div>
        {sessions.length === 0 && (
          <p className="no-availability">No available sessions for {selectedClass.name}. Please check back later.</p>
        )}
      </div>
    )
  }

  const DateRangeSelection = () => (
    <div className="step-container">
      <h3>{config?.copy?.dateRangeLabel || 'Select Rental Dates'}</h3>
      <div className="date-inputs">
        <div className="date-group">
          <label>Start Date:</label>
          <input
            type="date"
            value={selectedDateRange.start}
            onChange={async (e) => {
              const newStart = e.target.value
              setSelectedDateRange(prev => ({ ...prev, start: newStart }))
              if (newStart && selectedDateRange.end) {
                await fetchInventory(newStart, selectedDateRange.end)
              }
            }}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
        <div className="date-group">
          <label>End Date:</label>
          <input
            type="date"
            value={selectedDateRange.end}
            onChange={async (e) => {
              const newEnd = e.target.value
              setSelectedDateRange(prev => ({ ...prev, end: newEnd }))
              if (selectedDateRange.start && newEnd) {
                await fetchInventory(selectedDateRange.start, newEnd)
              }
            }}
            min={selectedDateRange.start || new Date().toISOString().split('T')[0]}
          />
        </div>
        {selectedDateRange.start && selectedDateRange.end && (
          <div className="date-summary">
            <p>Duration: {Math.ceil((new Date(selectedDateRange.end) - new Date(selectedDateRange.start)) / (1000 * 60 * 60 * 24))} nights</p>
          </div>
        )}
      </div>
    </div>
  )

  const ItemSelection = () => {
    const itemsToShow = availableItems.length > 0 ? availableItems : config?.catalog?.filter(item => item.type === 'rental') || []
    
    if (loadingInventory) {
      return (
        <div className="step-container">
          <h3>Select Item</h3>
          <div className="loading-message">
            <p>Checking availability for your selected dates...</p>
          </div>
        </div>
      )
    }

    return (
      <div className="step-container">
        <h3>Select Item</h3>
        {selectedDateRange.start && selectedDateRange.end && (
          <p className="date-info">Available for {selectedDateRange.start} to {selectedDateRange.end}</p>
        )}
        <div className="options-grid">
          {itemsToShow.map(item => {
            const availableCount = item.availableCount !== undefined ? item.availableCount : item.inventory
            const isAvailable = availableCount > 0
            return (
              <button
                key={item.id}
                className={`option-button ${selectedItem?.id === item.id ? 'selected' : ''} ${!isAvailable ? 'disabled' : ''}`}
                onClick={() => isAvailable && setSelectedItem(item)}
                disabled={!isAvailable}
              >
                <div>
                  <h4>{item.name}</h4>
                  <p style={{ color: '#059669', fontWeight: 500, margin: 0 }}>
                    Type: {item.type || 'rental'}
                  </p>
                  <p className="availability">
                    {isAvailable 
                      ? `${availableCount} available`
                      : 'Not available for selected dates'
                    }
                  </p>
                  <p className="price">${item.pricePerNight}/night</p>
                  {selectedDateRange.start && selectedDateRange.end && (
                    <p className="total-price">
                      Total: ${item.pricePerNight * Math.ceil((new Date(selectedDateRange.end) - new Date(selectedDateRange.start)) / (1000 * 60 * 60 * 24))}
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Customer Info Component
  const CustomerInfoForm = () => (
    <div className="step-container">
      <h3>Your Information</h3>
      <div className="form-fields">
        <div className="field-group">
          <label>Name:</label>
          <input
            type="text"
            value={customerInfo.name}
            onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div className="field-group">
          <label>Email:</label>
          <input
            type="email"
            value={customerInfo.email}
            onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
            required
          />
        </div>
        <div className="field-group">
          <label>Phone:</label>
          <input
            type="tel"
            value={customerInfo.phone}
            onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
            required
          />
        </div>
      </div>
    </div>
  )

  // Flow renderer - renders steps based on config.layout.flow
  const renderCurrentStep = () => {
    const currentStepIndex = getCurrentStepIndex()
    const flow = config?.layout?.flow || []
    const currentStep = flow[currentStepIndex]

    if (currentStepIndex >= flow.length) {
      return <CustomerInfoForm />
    }

    switch (currentStep) {
      case 'service': return <ServiceSelection />
      case 'provider': return <ProviderSelection />
      case 'timeslot': return <TimeSlotSelection />
      case 'session': return <SessionSelection />
      case 'dateRange': return <DateRangeSelection />
      case 'item': return <ItemSelection />
      default: return <div>Unknown step: {currentStep}</div>
    }
  }

  // Show error if config loading failed
  if (error) {
    return (
      <div className="booking-container error">
        <h2>Error Loading Booking</h2>
        <p>{error}</p>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="booking-container loading">
        <h2>Loading...</h2>
      </div>
    )
  }

  return (
    <div className="booking-container">
      <div className="booking-header">
        <h2>{config.branding?.title || 'Book Now'}</h2>
        <p>{config.branding?.description || 'Select your preferences'}</p>
      </div>

      <form onSubmit={handleBookingSubmit} className="booking-form">
        {renderCurrentStep()}
        
        {getCurrentStepIndex() >= (config?.layout?.flow?.length || 0) && (
          <div className="form-actions">
            <button 
              type="submit" 
              className="submit-button"
              disabled={isLoading || !customerInfo.name || !customerInfo.email}
            >
              {isLoading ? 'Booking...' : 'Complete Booking'}
            </button>
          </div>
        )}
      </form>

      <div className="progress-indicator">
        <div className="progress-steps">
          {config?.layout?.flow?.map((step, index) => (
            <div 
              key={step} 
              className={`progress-step ${index <= getCurrentStepIndex() ? 'completed' : ''}`}
            >
              {step.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
            </div>
          ))}
          <div 
            className={`progress-step ${getCurrentStepIndex() >= (config?.layout?.flow?.length || 0) ? 'completed' : ''}`}
          >
            Contact Info
          </div>
        </div>
      </div>

      
      {showSuccessModal && (
        <div style={modalOverlayStyle} onClick={() => setShowSuccessModal(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <div style={successIconStyle}>✓</div>
              <h3 style={{ margin: '1rem 0 0.5rem 0', fontSize: '1.5rem', fontWeight: '600' }}>
                Booking Confirmed!
              </h3>
            </div>
            <div style={modalBodyStyle}>
              <p style={{ textAlign: 'center', color: '#6b7280', lineHeight: '1.5' }}>
                Your booking has been successfully confirmed. You will receive a confirmation email shortly.
              </p>
            </div>
            <div style={modalFooterStyle}>
              <button 
                style={primaryButtonStyle}
                onClick={() => setShowSuccessModal(false)}
                onMouseEnter={e => e.target.style.opacity = '0.9'}
                onMouseLeave={e => e.target.style.opacity = '1'}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      
      {showErrorModal && (
        <div style={modalOverlayStyle} onClick={() => setShowErrorModal(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <div style={errorIconStyle}>!</div>
              <h3 style={{ margin: '1rem 0 0.5rem 0', fontSize: '1.5rem', fontWeight: '600' }}>
                Booking Error
              </h3>
            </div>
            <div style={modalBodyStyle}>
              <p style={{ textAlign: 'center', color: '#6b7280', lineHeight: '1.5' }}>
                {errorMessage}
              </p>
            </div>
            <div style={modalFooterStyle}>
              <button 
                style={primaryButtonStyle}
                onClick={() => setShowErrorModal(false)}
                onMouseEnter={e => e.target.style.opacity = '0.9'}
                onMouseLeave={e => e.target.style.opacity = '1'}
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000
};

const modalContentStyle = {
  backgroundColor: 'white',
  borderRadius: '8px',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  width: '90%',
  maxWidth: '400px',
  overflow: 'hidden'
};

const modalHeaderStyle = {
  padding: '1.5rem 1.5rem 1rem 1.5rem',
  borderBottom: '1px solid #e5e7eb',
  textAlign: 'center'
};

const modalBodyStyle = {
  padding: '0 1.5rem'
};

const modalFooterStyle = {
  padding: '1rem 1.5rem 1.5rem 1.5rem',
  textAlign: 'center'
};

const primaryButtonStyle = {
  backgroundColor: 'var(--primary-color, #3b82f6)',
  color: 'white',
  border: 'none',
  padding: '0.75rem 2rem',
  borderRadius: '6px',
  fontSize: '1rem',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'opacity 0.2s ease'
};

const successIconStyle = {
  width: '60px',
  height: '60px',
  borderRadius: '50%',
  backgroundColor: '#10b981',
  color: 'white',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '2rem',
  fontWeight: 'bold',
  margin: '0 auto'
};

const errorIconStyle = {
  width: '60px',
  height: '60px',
  borderRadius: '50%',
  backgroundColor: '#ef4444',
  color: 'white',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '2rem',
  fontWeight: 'bold',
  margin: '0 auto'
};