import { memo, useMemo, useState } from 'react';
import { FixedSizeList as List } from 'react-window';

const TimeSlot = memo(({ index, style, data }) => {
  const { slots, selectedTimeSlot, onTimeSlotSelect, handleKeyDown } = data;
  const slot = slots[index];
  
  return (
    <div style={style}>
      <div
        className={`time-slot ${selectedTimeSlot === slot.time ? 'selected' : ''} ${!slot.available ? 'disabled' : ''}`}
        onClick={() => slot.available && onTimeSlotSelect(slot.time)}
        onKeyDown={(e) => handleKeyDown(e, slot)}
        tabIndex={slot.available ? 0 : -1}
        role="button"
        aria-pressed={selectedTimeSlot === slot.time}
        aria-disabled={!slot.available}
      >
        <span className="time">{new Date(slot.time).toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit' 
        })}</span>
        {!slot.available && <span className="status">Booked</span>}
      </div>
      
      <style jsx>{`
        .time-slot {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 1rem;
          margin: 0.25rem 0;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: white;
        }
        
        .time-slot:hover:not(.disabled),
        .time-slot:focus:not(.disabled) {
          border-color: var(--primary-color);
          outline: none;
        }
        
        .time-slot.selected {
          border-color: var(--primary-color);
          background: rgba(var(--primary-color-rgb), 0.05);
        }
        
        .time-slot.disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: #f9fafb;
        }
        
        .time {
          font-weight: 500;
          color: var(--text-color);
        }
        
        .status {
          font-size: 0.8rem;
          color: #ef4444;
        }
      `}</style>
    </div>
  );
});

const TimeSlotSelector = memo(({ config, availability, selectedTimeSlot, onTimeSlotSelect, loading }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  
  const processedSlots = useMemo(() => {
    if (!availability || !Array.isArray(availability)) return [];
    
    
    if (availability.length === 0) {
      const slots = [];
      const today = new Date();
      for (let i = 0; i < 20; i++) {
        const time = new Date(today.getTime() + i * 30 * 60000); 
        slots.push({
          time: time.toISOString(),
          available: Math.random() > 0.3 
        });
      }
      return slots;
    }
    
    return availability;
  }, [availability]);
  
  const handleKeyDown = (event, slot) => {
    if ((event.key === 'Enter' || event.key === ' ') && slot.available) {
      event.preventDefault();
      onTimeSlotSelect(slot.time);
    }
  };
  
  const itemData = {
    slots: processedSlots,
    selectedTimeSlot,
    onTimeSlotSelect,
    handleKeyDown
  };

  if (loading) {
    return (
      <div className="time-slot-selector">
        <h3>{config.copy?.timeLabel || 'Pick a time'}</h3>
        <div className="loading">Loading available times...</div>
      </div>
    );
  }

  return (
    <div className="time-slot-selector">
      <h3>{config.copy?.timeLabel || 'Pick a time'}</h3>
      
      <div className="date-picker">
        <input 
          type="date" 
          value={currentDate.toISOString().split('T')[0]}
          onChange={(e) => setCurrentDate(new Date(e.target.value))}
          min={new Date().toISOString().split('T')[0]}
        />
      </div>
      
      <div 
        className="time-slots-container" 
        role="listbox" 
        aria-label="Available time slots"
      >
        {processedSlots.length > 50 ? (
          
          <List
            height={300}
            itemCount={processedSlots.length}
            itemSize={60}
            itemData={itemData}
          >
            {TimeSlot}
          </List>
        ) : (
          
          processedSlots.map((slot, index) => (
            <TimeSlot 
              key={slot.time} 
              index={index} 
              data={itemData} 
              style={{}} 
            />
          ))
        )}
      </div>
      
      <style jsx>{`
        .time-slot-selector {
          margin: 2rem 0;
        }
        
        .date-picker {
          margin: 1rem 0;
        }
        
        .date-picker input {
          padding: 0.5rem;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 1rem;
        }
        
        .time-slots-container {
          max-height: 400px;
          overflow-y: auto;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 0.5rem;
        }
        
        .loading {
          text-align: center;
          padding: 2rem;
          color: #6b7280;
        }
      `}</style>
    </div>
  );
});

TimeSlotSelector.displayName = 'TimeSlotSelector';
TimeSlot.displayName = 'TimeSlot';

export default TimeSlotSelector;