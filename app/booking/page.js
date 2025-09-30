import { readFile } from 'fs/promises'
import path from 'path'
import BookingClient from './booking-client'


function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? 
    `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : 
    '59, 130, 246';
}

async function getConfig(vertical) {
  try {
    
    const configPath = path.join(process.cwd(), '..', 'universal-booking-starter', 'configs', `${vertical}.json`);
    const configData = await readFile(configPath, 'utf8');
    const config = JSON.parse(configData);

    
    const cssVariables = config.branding?.theme ? {
      '--primary-color': config.branding.theme.primary,
      '--primary-color-rgb': hexToRgb(config.branding.theme.primary),
      '--background-color': config.branding.theme.background,
      '--text-color': config.branding.theme.text
    } : {
      '--primary-color': '#3b82f6',
      '--primary-color-rgb': '59, 130, 246',
      '--background-color': '#ffffff',
      '--text-color': '#111827'
    };

    return { 
      config, 
      vertical,
      cssVariables,
      error: null
    };
  } catch (error) {
    console.error('Config loading error:', error);
    return {
      config: null,
      vertical,
      cssVariables: {
        '--primary-color': '#3b82f6',
        '--primary-color-rgb': '59, 130, 246',
        '--background-color': '#ffffff',
        '--text-color': '#111827'
      },
      error: `Failed to load ${vertical} config. Available verticals: salon, class, rental.`
    };
  }
}

export async function generateMetadata({ searchParams }) {
  const vertical = searchParams?.vertical || 'salon';
  const data = await getConfig(vertical);
  
  return {
    title: `${data.config?.branding?.name || vertical.charAt(0).toUpperCase() + vertical.slice(1)} - Booking`,
    description: `Book ${vertical} services with our platform`,
  };
}

export default async function BookingPage({ searchParams }) {
  const vertical = searchParams?.vertical || 'salon';
  const data = await getConfig(vertical);

  return (
    <>
      
      <style dangerouslySetInnerHTML={{
        __html: `
        :root {
          ${Object.entries(data.cssVariables).map(([key, value]) => `${key}: ${value};`).join('\n          ')}
        }
        
        /* Professional, clean styling */
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: var(--background-color);
          color: var(--text-color);
          line-height: 1.6;
        }
        
        .booking-container {
          min-height: 100vh;
          background-color: var(--background-color);
        }
        
        .booking-header {
          background-color: var(--background-color);
          border-bottom: 1px solid #e5e7eb;
          padding: 2rem;
        }
        
        .primary-button {
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 4px;
          font-weight: 500;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        
        .primary-button:hover:not(:disabled) {
          opacity: 0.9;
        }
        
        .primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .section {
          margin: 2rem 0;
        }
        
        .section h2 {
          margin: 0 0 1rem 0;
          font-size: 1.25rem;
          font-weight: 600;
        }
        
        .grid {
          display: grid;
          gap: 1rem;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        }
        
        .card {
          border: 2px solid #e5e7eb;
          border-radius: 6px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.2s;
          background: white;
        }
        
        .card:hover {
          border-color: var(--primary-color);
        }
        
        .card.selected {
          border-color: var(--primary-color);
          background-color: rgba(var(--primary-color-rgb), 0.05);
        }
        
        .form-group {
          margin: 1rem 0;
        }
        
        .form-input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 4px;
          font-size: 1rem;
        }
        
        .form-input:focus {
          outline: none;
          border-color: var(--primary-color);
        }
        `
      }} />
      
      
      <div className="booking-container">
        <header className="booking-header">
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '600' }}>
            {data.config?.branding?.name || 'Universal Booking Platform'}
          </h1>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '1rem', color: '#6b7280' }}>
            {vertical.charAt(0).toUpperCase() + vertical.slice(1)} Booking System
          </p>
        </header>
        
        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
          <BookingClient 
            config={data.config}
            vertical={data.vertical}
            error={data.error}
            cssVariables={data.cssVariables}
          />
        </main>
      </div>
    </>
  );
}