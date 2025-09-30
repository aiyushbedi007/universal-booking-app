import { memo, useMemo } from 'react';

const SessionSelector = memo(({ config, sessions, selectedSession, onSessionSelect, loading }) => {
  const processedSessions = useMemo(() => {
    if (!sessions || !Array.isArray(sessions)) return [];
    
    
    if (sessions.length === 0) {
      const demoSessions = [];
      const today = new Date();
      
      config.catalog?.forEach(classItem => {
        for (let i = 0; i < 7; i++) {
          const sessionDate = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
          const morningTime = new Date(sessionDate);
          morningTime.setHours(9, 0, 0, 0);
          
          const eveningTime = new Date(sessionDate);
          eveningTime.setHours(18, 0, 0, 0);
          
          demoSessions.push({
            id: `${classItem.id}_${i}_morning`,
            classId: classItem.id,
            className: classItem.name,
            startTime: morningTime.toISOString(),
            endTime: new Date(morningTime.getTime() + (classItem.durationMinutes || 60) * 60000).toISOString(),
            seatsAvailable: Math.floor(Math.random() * (classItem.seatsTotal || 20)),
            seatsTotal: classItem.seatsTotal || 20,
            price: classItem.price || 15
          });
          
          demoSessions.push({
            id: `${classItem.id}_${i}_evening`,
            classId: classItem.id,
            className: classItem.name,
            startTime: eveningTime.toISOString(),
            endTime: new Date(eveningTime.getTime() + (classItem.durationMinutes || 60) * 60000).toISOString(),
            seatsAvailable: Math.floor(Math.random() * (classItem.seatsTotal || 20)),
            seatsTotal: classItem.seatsTotal || 20,
            price: classItem.price || 15
          });
        }
      });
      
      return demoSessions;
    }
    
    return sessions;
  }, [sessions, config.catalog]);
  
  const handleKeyDown = (event, session) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (session.seatsAvailable > 0) {
        onSessionSelect(session);
      }
    }
  };

  if (loading) {
    return (
      <div className="session-selector">
        <h3>{config.copy?.sessionLabel || 'Select a session'}</h3>
        <div className="loading">Loading available sessions...</div>
      </div>
    );
  }

  return (
    <div className="session-selector">
      <h3>{config.copy?.sessionLabel || 'Select a session'}</h3>
      
      <div 
        className="sessions-list" 
        role="listbox" 
        aria-label="Available class sessions"
      >
        {processedSessions.map((session) => {
          const startDate = new Date(session.startTime);
          const isAvailable = session.seatsAvailable > 0;
          const isSelected = selectedSession?.id === session.id;
          
          return (
            <div
              key={session.id}
              className={`session-card ${
                isSelected ? 'selected' : ''
              } ${!isAvailable ? 'full' : ''}`}
              onClick={() => isAvailable && onSessionSelect(session)}
              onKeyDown={(e) => handleKeyDown(e, session)}
              tabIndex={isAvailable ? 0 : -1}
              role="option"
              aria-selected={isSelected}
              aria-disabled={!isAvailable}
            >
              <div className="session-header">
                <h4 className="session-title">{session.className}</h4>
                <span className="session-price">${session.price}</span>
              </div>
              
              <div className="session-time">
                <span className="date">
                  {startDate.toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </span>
                <span className="time">
                  {startDate.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit' 
                  })}
                </span>
              </div>
              
              <div className="session-availability">
                {isAvailable ? (
                  <span className="seats-available">
                    {session.seatsAvailable} {config.copy?.seatsLeftLabel || 'seats left'}
                  </span>
                ) : (
                  <span className="seats-full">Class Full</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      <style jsx>{`
        .session-selector {
          margin: 2rem 0;
        }
        
        .sessions-list {
          display: grid;
          gap: 1rem;
          margin-top: 1rem;
        }
        
        .session-card {
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          background: white;
        }
        
        .session-card:hover:not(.full),
        .session-card:focus:not(.full) {
          border-color: var(--primary-color);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          outline: none;
        }
        
        .session-card.selected {
          border-color: var(--primary-color);
          background: rgba(var(--primary-color-rgb), 0.05);
        }
        
        .session-card.full {
          opacity: 0.6;
          cursor: not-allowed;
          background: #f9fafb;
        }
        
        .session-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }
        
        .session-title {
          margin: 0;
          color: var(--text-color);
          font-size: 1.1rem;
        }
        
        .session-price {
          font-weight: 600;
          color: var(--primary-color);
          font-size: 1.1rem;
        }
        
        .session-time {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        
        .date {
          color: #6b7280;
          font-weight: 500;
        }
        
        .time {
          color: var(--text-color);
          font-weight: 600;
        }
        
        .session-availability {
          text-align: right;
        }
        
        .seats-available {
          color: #059669;
          font-weight: 500;
        }
        
        .seats-full {
          color: #ef4444;
          font-weight: 500;
        }
        
        .loading {
          text-align: center;
          padding: 2rem;
          color: #6b7280;
        }
        
        @media (max-width: 768px) {
          .session-header {
            flex-direction: column;
            gap: 0.5rem;
          }
          
          .session-time {
            flex-direction: column;
            gap: 0.25rem;
          }
        }
      `}</style>
    </div>
  );
});

SessionSelector.displayName = 'SessionSelector';

export default SessionSelector;