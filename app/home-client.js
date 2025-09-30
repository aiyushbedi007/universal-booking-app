'use client'

import Link from 'next/link'

export default function HomeClient() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8fafc',
      padding: '2rem',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: '600', 
            color: '#1f2937', 
            margin: '0 0 1rem 0'
          }}>
            Universal Booking Platform
          </h1>
          <p style={{ 
            fontSize: '1.1rem', 
            color: '#6b7280', 
            margin: '0 0 3rem 0',
            maxWidth: '600px',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}>
            Choose your booking type to get started. Each vertical provides a tailored booking experience based on your business needs.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          <Link 
            href="/booking?vertical=salon" 
            style={{ textDecoration: 'none' }}
          >
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
            onMouseOver={(e) => {
              e.target.style.borderColor = '#3b82f6'
              e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)'
            }}
            onMouseOut={(e) => {
              e.target.style.borderColor = '#e5e7eb'
              e.target.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    margin: '0 0 0.5rem 0',
                    color: '#1f2937'
                  }}>
                    Salon Booking
                  </h3>
                  <p style={{ 
                    color: '#6b7280', 
                    margin: '0',
                    fontSize: '0.95rem'
                  }}>
                    Service selection → Provider choice → Time slot booking
                  </p>
                </div>
                <div style={{ 
                  color: '#3b82f6', 
                  fontSize: '1.5rem',
                  fontWeight: '500'
                }}>
                  →
                </div>
              </div>
            </div>
          </Link>

          <Link 
            href="/booking?vertical=class" 
            style={{ textDecoration: 'none' }}
          >
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
            onMouseOver={(e) => {
              e.target.style.borderColor = '#3b82f6'
              e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)'
            }}
            onMouseOut={(e) => {
              e.target.style.borderColor = '#e5e7eb'
              e.target.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    margin: '0 0 0.5rem 0',
                    color: '#1f2937'
                  }}>
                    Class Booking
                  </h3>
                  <p style={{ 
                    color: '#6b7280', 
                    margin: '0',
                    fontSize: '0.95rem'
                  }}>
                    Fixed session times with seat capacity management
                  </p>
                </div>
                <div style={{ 
                  color: '#3b82f6', 
                  fontSize: '1.5rem',
                  fontWeight: '500'
                }}>
                  →
                </div>
              </div>
            </div>
          </Link>

          <Link 
            href="/booking?vertical=rental" 
            style={{ textDecoration: 'none' }}
          >
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
            onMouseOver={(e) => {
              e.target.style.borderColor = '#3b82f6'
              e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)'
            }}
            onMouseOut={(e) => {
              e.target.style.borderColor = '#e5e7eb'
              e.target.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    margin: '0 0 0.5rem 0',
                    color: '#1f2937'
                  }}>
                    Rental Booking
                  </h3>
                  <p style={{ 
                    color: '#6b7280', 
                    margin: '0',
                    fontSize: '0.95rem'
                  }}>
                    Date range selection with inventory tracking
                  </p>
                </div>
                <div style={{ 
                  color: '#3b82f6', 
                  fontSize: '1.5rem',
                  fontWeight: '500'
                }}>
                  →
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link 
            href="/widget-demo" 
            style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              background: '#3b82f6',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '500',
              fontSize: '0.95rem',
              transition: 'background 0.2s ease'
            }}
            onMouseOver={(e) => e.target.style.background = '#2563eb'}
            onMouseOut={(e) => e.target.style.background = '#3b82f6'}
          >
            View Widget Demo
          </Link>
        </div>
      </div>
    </div>
  )
}