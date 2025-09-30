import { memo } from 'react';

const ProviderSelector = memo(({ config, providers, selectedProvider, onProviderSelect }) => {
  const handleKeyDown = (event, provider) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onProviderSelect(provider);
    }
  };

  return (
    <div className="provider-selector">
      <h3>{config.copy?.providersLabel || 'Choose a provider'}</h3>
      <div 
        className="providers-list" 
        role="radiogroup" 
        aria-label="Available providers"
      >
        {providers.map((provider) => (
          <div
            key={provider.id}
            className={`provider-item ${selectedProvider?.id === provider.id ? 'selected' : ''}`}
            onClick={() => onProviderSelect(provider)}
            onKeyDown={(e) => handleKeyDown(e, provider)}
            tabIndex={0}
            role="radio"
            aria-checked={selectedProvider?.id === provider.id}
          >
            <div className="provider-avatar">
              {provider.name.charAt(0).toUpperCase()}
            </div>
            <span className="provider-name">{provider.name}</span>
          </div>
        ))}
      </div>
      
      <style jsx>{`
        .provider-selector {
          margin: 2rem 0;
        }
        
        .providers-list {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin-top: 1rem;
        }
        
        .provider-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: white;
        }
        
        .provider-item:hover,
        .provider-item:focus {
          border-color: var(--primary-color);
          outline: none;
        }
        
        .provider-item.selected {
          border-color: var(--primary-color);
          background: rgba(var(--primary-color-rgb), 0.05);
        }
        
        .provider-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--primary-color);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
        }
        
        .provider-name {
          font-weight: 500;
          color: var(--text-color);
        }
      `}</style>
    </div>
  );
});

ProviderSelector.displayName = 'ProviderSelector';

export default ProviderSelector;