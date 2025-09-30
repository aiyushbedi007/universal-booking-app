import { memo } from 'react';

const ServiceSelector = memo(({ config, services, selectedService, onServiceSelect }) => {
  const handleKeyDown = (event, service) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onServiceSelect(service);
    }
  };

  return (
    <div className="service-selector">
      <h3>{config.copy?.servicesLabel || 'Choose a service'}</h3>
      <div 
        className="services-grid" 
        role="grid" 
        aria-label="Available services"
      >
        {services.map((service) => (
          <div
            key={service.id}
            className={`service-card ${selectedService?.id === service.id ? 'selected' : ''}`}
            onClick={() => onServiceSelect(service)}
            onKeyDown={(e) => handleKeyDown(e, service)}
            tabIndex={0}
            role="gridcell"
            aria-selected={selectedService?.id === service.id}
          >
            <h4>{service.name}</h4>
            {service.durationMinutes && (
              <p className="duration">{service.durationMinutes} minutes</p>
            )}
            {service.price && (
              <p className="price">${service.price}</p>
            )}
            {service.pricePerNight && (
              <p className="price">${service.pricePerNight}/night</p>
            )}
            {service.seatsTotal && (
              <p className="capacity">Max {service.seatsTotal} seats</p>
            )}
          </div>
        ))}
      </div>
      
      <style jsx>{`
        .service-selector {
          margin: 2rem 0;
        }
        
        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }
        
        .service-card {
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          background: white;
        }
        
        .service-card:hover,
        .service-card:focus {
          border-color: var(--primary-color);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          outline: none;
        }
        
        .service-card.selected {
          border-color: var(--primary-color);
          background: rgba(var(--primary-color-rgb), 0.05);
        }
        
        .service-card h4 {
          margin: 0 0 0.5rem 0;
          color: var(--text-color);
        }
        
        .service-card p {
          margin: 0.25rem 0;
          color: #6b7280;
          font-size: 0.9rem;
        }
        
        .price {
          font-weight: 600;
          color: var(--primary-color);
        }
      `}</style>
    </div>
  );
});

ServiceSelector.displayName = 'ServiceSelector';

export default ServiceSelector;