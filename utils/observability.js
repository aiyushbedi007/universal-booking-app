import { v4 as uuidv4 } from 'uuid';


export const generateRequestId = () => {
  if (typeof window !== 'undefined') {
    
    if (!window.__bookingRequestId) {
      window.__bookingRequestId = uuidv4();
    }
    return window.__bookingRequestId;
  }
  
  return uuidv4();
};


export const performanceMonitor = {
  
  trackWebVitals: () => {
    if (typeof window === 'undefined') return;
    
    try {
      
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'largest-contentful-paint') {
            log('performance_lcp', {
              value: Math.round(entry.startTime),
              url: window.location.href
            });
          }
        });
      });
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
      
      
      const paintObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.name === 'first-contentful-paint') {
            log('performance_fcp', {
              value: Math.round(entry.startTime),
              url: window.location.href
            });
          }
        });
      });
      paintObserver.observe({ type: 'paint', buffered: true });
      
    } catch (error) {
      log('performance_monitoring_error', { error: error.message }, 'error');
    }
  },
  

  getBundleSize: () => {
    if (typeof navigator !== 'undefined' && navigator.connection) {
      log('performance_connection', {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt
      });
    }
  },
  
  
  trackComponentRender: (componentName, startTime) => {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    if (duration > 16) { 
      log('performance_component_slow', {
        component: componentName,
        duration: Math.round(duration)
      }, 'warn');
    }
  },
  
  
  trackApiTiming: (url, startTime, endTime, success = true) => {
    const duration = endTime - startTime;
    log('performance_api', {
      url,
      duration: Math.round(duration),
      success,
      slow: duration > 2000
    });
  }
};


export const log = (event, data = {}, level = 'info') => {
  const requestId = generateRequestId();
  const logEntry = {
    timestamp: new Date().toISOString(),
    requestId,
    event,
    level,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server',
    url: typeof window !== 'undefined' ? window.location.href : 'server',
    ...data
  };
  
  if (typeof window !== 'undefined') {
    
    const colors = {
      info: '#2563eb',
      warn: '#d97706', 
      error: '#dc2626',
      success: '#059669'
    };
    
    console.log(
      `%c[${level.toUpperCase()}] ${event}`,
      `color: ${colors[level] || colors.info}; font-weight: bold;`,
      logEntry
    );
    
    
    try {
      const logs = JSON.parse(sessionStorage.getItem('booking_logs') || '[]');
      logs.push(logEntry);
      
      if (logs.length > 100) logs.shift();
      sessionStorage.setItem('booking_logs', JSON.stringify(logs));
    } catch (e) {
      console.log('[Booking] ' + event, data);
    }
  } else {
    
    console.log(JSON.stringify(logEntry));
  }
};


export const apiCall = async (url, options = {}) => {
  const requestId = generateRequestId();
  const startTime = performance.now();
  
  try {
    log('api_call_start', { url, method: options.method || 'GET' });
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'X-Request-ID': requestId,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    const endTime = performance.now();
    
    if (!response.ok) {
      performanceMonitor.trackApiTiming(url, startTime, endTime, false);
      
      
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait and try again.');
      } else if (response.status >= 500) {
        throw new Error('Server temporarily unavailable. Please try again.');
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    }
    
    const data = await response.json();
    
    performanceMonitor.trackApiTiming(url, startTime, endTime, true);
    log('api_call_success', { 
      url, 
      status: response.status,
      duration: Math.round(endTime - startTime)
    });
    
    return data;
  } catch (error) {
    const endTime = performance.now();
    performanceMonitor.trackApiTiming(url, startTime, endTime, false);
    
    log('api_error', { 
      url, 
      error: error.message,
      duration: Math.round(endTime - startTime)
    }, 'error');
    throw error;
  }
};


if (typeof window !== 'undefined') {
 
  window.addEventListener('load', () => {
    setTimeout(() => {
      performanceMonitor.trackWebVitals();
      performanceMonitor.getBundleSize();
      
      log('page_loaded', {
        loadTime: Math.round(performance.now()),
        path: window.location.pathname
      });
    }, 0);
  });
  
  
  window.addEventListener('error', (event) => {
    log('javascript_error', {
      message: event.message,
      filename: event.filename,
      line: event.lineno,
      column: event.colno
    }, 'error');
  });
  
  
  window.addEventListener('unhandledrejection', (event) => {
    log('promise_rejection', {
      reason: event.reason?.toString() || 'Unknown'
    }, 'error');
  });
}