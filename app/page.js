import { Metadata } from 'next'
import HomeClient from './home-client'

export const metadata = {
  title: 'Universal Booking Platform',
  description: 'Universal booking platform for salons, classes, and rentals',
}

export default function Home() {
  return <HomeClient />
}

const cardStyle = {
  padding: '2rem',
  border: '2px solid #e5e7eb',
  borderRadius: '12px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  background: 'white',
  textAlign: 'center',
  position: 'relative',
};

const featureCardStyle = {
  padding: '1.5rem',
  background: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  transition: 'all 0.2s ease',
  cursor: 'pointer'
};

const badgeStyle = {
  position: 'absolute',
  top: '1rem',
  right: '1rem',
  background: '#3b82f6',
  color: 'white',
  padding: '0.25rem 0.75rem',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: '600'
};

const linkButtonStyle = {
  display: 'inline-block',
  padding: '0.75rem 1.5rem',
  background: '#3b82f6',
  color: 'white',
  textDecoration: 'none',
  borderRadius: '6px',
  fontWeight: '500',
  transition: 'background 0.2s ease'
};