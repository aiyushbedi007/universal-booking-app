(function() {
  'use strict';
  
  
  const WIDGET_CONFIG = {
    baseUrl: window.location.origin,
    version: '1.0.0',
    retryAttempts: 3,
    retryDelay: 1000
  };
  
  
  function generateRequestId() {
    return 'widget_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
  }
  
  
  function log(event, data = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      requestId: window.__widgetRequestId || generateRequestId(),
      event,
      widget: true,
      ...data
    };
    
    try {
      console.log('[GHL-Widget]', logEntry);
      
      
      const logs = JSON.parse(sessionStorage.getItem('widget_logs') || '[]');
      logs.push(logEntry);
      if (logs.length > 50) logs.shift();
      sessionStorage.setItem('widget_logs', JSON.stringify(logs));
    } catch (e) {
      
      console.log('[GHL-Widget] ' + event, data);
    }
  }
  
  
  async function fetchConfig(configUrl, attempt = 1) {
    try {
      log('config_fetch_start', { configUrl, attempt });
      
      const response = await fetch(configUrl, {
        headers: {
          'X-Request-ID': window.__widgetRequestId || generateRequestId(),
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const config = await response.json();
      log('config_fetch_success', { configUrl, vertical: config.vertical });
      
      return config;
    } catch (error) {
      log('config_fetch_error', { configUrl, attempt, error: error.message });
      
      if (attempt < WIDGET_CONFIG.retryAttempts) {
        log('config_fetch_retry', { configUrl, attempt: attempt + 1 });
        await new Promise(resolve => setTimeout(resolve, WIDGET_CONFIG.retryDelay * attempt));
        return fetchConfig(configUrl, attempt + 1);
      }
      
      throw error;
    }
  }
  
  
  function createErrorDisplay(container, message) {
    container.innerHTML = `
      <div style="
        padding: 2rem;
        text-align: center;
        border: 2px dashed #e5e7eb;
        border-radius: 8px;
        background: #f9fafb;
        color: #6b7280;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="font-size: 2rem; margin-bottom: 1rem;">⚠️</div>
        <h3 style="margin: 0 0 0.5rem 0; color: #374151;">Booking Widget Unavailable</h3>
        <p style="margin: 0; font-size: 0.9rem;">${message}</p>
        <button onclick="window.GHLBooking.init()" style="
          margin-top: 1rem;
          padding: 0.5rem 1rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9rem;
        ">Try Again</button>
      </div>
    `;
  }
  
  
  function createLoadingDisplay(container) {
    container.innerHTML = `
      <div style="
        padding: 2rem;
        text-align: center;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: white;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="
          display: inline-block;
          width: 40px;
          height: 40px;
          border: 4px solid #e5e7eb;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        "></div>
        <p style="margin: 0; color: #6b7280;">Loading booking widget...</p>
      </div>
      <style>
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    `;
  }
  
  
  async function createBookingIframe(container, vertical, configUrl = null) {
    try {
      createLoadingDisplay(container);
      
      
      let config = null;
      if (configUrl) {
        config = await fetchConfig(configUrl);
        vertical = config.vertical || vertical;
      }
      
      const iframe = document.createElement('iframe');
      const iframeSrc = `${WIDGET_CONFIG.baseUrl}/booking?vertical=${vertical}&embedded=true`;
      
      iframe.src = iframeSrc;
      iframe.style.cssText = `
        width: 100%;
        min-height: 600px;
        border: none;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        background: white;
      `;
      
      iframe.setAttribute('title', `${vertical.charAt(0).toUpperCase() + vertical.slice(1)} Booking Widget`);
      iframe.setAttribute('aria-label', 'Interactive booking form');
      iframe.setAttribute('loading', 'lazy');
      
      
      iframe.onload = function() {
        log('widget_iframe_loaded', { vertical, configUrl, src: iframeSrc });
        
        
        try {
          iframe.contentWindow.postMessage({
            type: 'WIDGET_CONFIG',
            config: {
              embedded: true,
              configUrl,
              vertical,
              theme: config?.branding?.theme || null
            }
          }, '*');
        } catch (e) {
          log('widget_postmessage_error', { error: e.message });
        }
      };
      
      iframe.onerror = function(error) {
        log('widget_iframe_error', { error: error.message || 'Iframe failed to load' });
        createErrorDisplay(container, 'Failed to load booking interface. Please check your connection and try again.');
      };
      
      
      container.innerHTML = '';
      container.appendChild(iframe);
      
      log('widget_created', { vertical, configUrl });
      
    } catch (error) {
      log('widget_creation_error', { vertical, configUrl, error: error.message });
      createErrorDisplay(container, `Unable to load ${vertical} booking: ${error.message}`);
    }
  }
  
  
  async function initializeWidget() {
    log('widget_init_start');
    
    try {
      
      const containers = document.querySelectorAll('[data-ghl-booking]');
      
      if (containers.length === 0) {
        
        const legacyContainers = document.querySelectorAll('#ghl-booking[data-config], [data-config]');
        
        for (const container of legacyContainers) {
          const configUrl = container.getAttribute('data-config');
          if (configUrl) {
            await createBookingIframe(container, 'salon', configUrl);
          }
        }
        
        if (legacyContainers.length === 0) {
          log('widget_no_containers_found', {}, 'warn');
        }
      } else {
        
        for (const container of containers) {
          const vertical = container.getAttribute('data-ghl-booking') || 'salon';
          await createBookingIframe(container, vertical);
        }
      }
      
      log('widget_init_complete', { containerCount: containers.length });
      
    } catch (error) {
      log('widget_init_error', { error: error.message }, 'error');
    }
  }
  
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeWidget);
  } else {
    initializeWidget();
  }
  
  
  if (window.MutationObserver) {
    const observer = new MutationObserver(function(mutations) {
      let shouldReinit = false;
      
      mutations.forEach(function(mutation) {
        mutation.addedNodes.forEach(function(node) {
          if (node.nodeType === 1 && 
              (node.hasAttribute('data-ghl-booking') || 
               node.hasAttribute('data-config') ||
               node.id === 'ghl-booking')) {
            shouldReinit = true;
          }
        });
      });
      
      if (shouldReinit) {
        log('widget_dynamic_init');
        setTimeout(initializeWidget, 100); 
      }
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
  }
  
  
  window.addEventListener('message', function(event) {
    if (event.origin !== WIDGET_CONFIG.baseUrl) return;
    
    if (event.data.type === 'BOOKING_SUCCESS') {
      log('widget_booking_success', event.data.booking);
      
      window.dispatchEvent(new CustomEvent('ghl-booking-success', { detail: event.data.booking }));
    } else if (event.data.type === 'BOOKING_ERROR') {
      log('widget_booking_error', { error: event.data.error });
      window.dispatchEvent(new CustomEvent('ghl-booking-error', { detail: event.data.error }));
    }
  });
  
  
  window.GHLBooking = {
    init: initializeWidget,
    version: WIDGET_CONFIG.version,
    logs: () => JSON.parse(sessionStorage.getItem('widget_logs') || '[]'),
    clearLogs: () => sessionStorage.removeItem('widget_logs')
  };
  
  log('widget_script_loaded', { version: WIDGET_CONFIG.version });
  
})();