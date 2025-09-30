import { memo, useState, useEffect } from 'react';

const DateRangeSelector = memo(({ config, selectedDateRange, onDateRangeChange }) => {
  const [startDate, setStartDate] = useState(selectedDateRange.start || '');
  const [endDate, setEndDate] = useState(selectedDateRange.end || '');
  const [error, setError] = useState('');

  
  useEffect(() => {
    setError('');
    
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      
      if (config.policies?.minNights && diffDays < config.policies.minNights) {
        setError(`Minimum stay is ${config.policies.minNights} night${config.policies.minNights > 1 ? 's' : ''}`);
        return;
      }
      
      
      if (config.policies?.maxNights && diffDays > config.policies.maxNights) {
        setError(`Maximum stay is ${config.policies.maxNights} nights`);
        return;
      }
      
      
      const today = new Date();
      const maxHorizon = new Date(today.getTime() + (config.constraints?.maxHorizonDays || 120) * 24 * 60 * 60 * 1000);
      
      if (end > maxHorizon) {
        setError(`Bookings can only be made up to ${config.constraints?.maxHorizonDays || 120} days in advance`);
        return;
      }
      
      
      onDateRangeChange({ start: startDate, end: endDate });
    } else {
      onDateRangeChange({ start: startDate, end: endDate });
    }
  }, [startDate, endDate, config, onDateRangeChange]);

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);
    
    
    if (endDate && newStartDate > endDate) {
      setEndDate('');
    }
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  };

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + (config.constraints?.maxHorizonDays || 120) * 24 * 60 * 60 * 1000)
    .toISOString().split('T')[0];

  return (
    <div className="date-range-selector">
      <h3>{config.copy?.dateRangeLabel || 'Select dates'}</h3>
      
      <div className="date-inputs">
        <div className="date-input-group">
          <label htmlFor="check-in">Check-in Date</label>
          <input
            id="check-in"
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            min={today}
            max={maxDate}
            required
            aria-describedby={error ? 'date-error' : undefined}
          />
        </div>
        
        <div className="date-input-group">
          <label htmlFor="check-out">Check-out Date</label>
          <input
            id="check-out"
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
            min={startDate || today}
            max={maxDate}
            required
            aria-describedby={error ? 'date-error' : undefined}
          />
        </div>
      </div>
      
      {error && (
        <div id="date-error" className="error-message" role="alert">
          {error}
        </div>
      )}
      
      {startDate && endDate && !error && (
        <div className="date-summary">
          <div className="nights-count">
            {Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24))} night{Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) > 1 ? 's' : ''}
          </div>
          <div className="date-range-display">
            {new Date(startDate).toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric' 
            })} → {new Date(endDate).toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric' 
            })}
          </div>
        </div>
      )}
      
      <style jsx>{`
        .date-range-selector {
          margin: 2rem 0;
        }
        
        .date-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-top: 1rem;
        }
        
        .date-input-group {
          display: flex;
          flex-direction: column;
        }
        
        .date-input-group label {
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: var(--text-color);
        }
        
        .date-input-group input {
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 6px;
          font-size: 1rem;
          transition: border-color 0.2s ease;
        }
        
        .date-input-group input:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), 0.1);
        }
        
        .date-input-group input:invalid {
          border-color: #ef4444;
        }
        
        .error-message {
          background: #fef2f2;
          color: #dc2626;
          padding: 0.75rem;
          border-radius: 6px;
          margin-top: 1rem;
          border: 1px solid #fecaca;
          font-size: 0.9rem;
        }
        
        .date-summary {
          background: rgba(var(--primary-color-rgb), 0.05);
          border: 1px solid rgba(var(--primary-color-rgb), 0.2);
          padding: 1rem;
          border-radius: 8px;
          margin-top: 1rem;
          text-align: center;
        }
        
        .nights-count {
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--primary-color);
          margin-bottom: 0.5rem;
        }
        
        .date-range-display {
          color: var(--text-color);
          font-weight: 500;
        }
        
        @media (max-width: 768px) {
          .date-inputs {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
});

DateRangeSelector.displayName = 'DateRangeSelector';

export default DateRangeSelector;