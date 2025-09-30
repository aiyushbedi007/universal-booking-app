'use client';

import { useEffect } from 'react';
import Script from 'next/script';

export default function WidgetDemoClient() {
  return (
    <>
      <div style={{ fontFamily: 'Arial, sans-serif', padding: '2rem', background: '#f9fafb' }}>
        <h1>Universal Booking Widget Demo</h1>
      
        
        
        <section style={{ marginBottom: '3rem', background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2> Salon Booking Widget</h2>
          <p>Service → Provider → Time Slot booking flow</p>
          <div id="salon-widget" data-ghl-booking="salon" style={{ minHeight: '400px' }}></div>
        </section>
        
       
        <section style={{ marginBottom: '3rem', background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2>Class Booking Widget</h2>
        
          <div id="class-widget" data-ghl-booking="class" style={{ minHeight: '400px' }}></div>
        </section>
        
        
        <section style={{ marginBottom: '3rem', background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2>Rental Booking Widget</h2>
       
          <div id="rental-widget" data-ghl-booking="rental" style={{ minHeight: '400px' }}></div>
        </section>
        
      
        <section style={{ marginBottom: '3rem', background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2> Format (Config URL)</h2>
       
          <div id="ghl-booking" data-config="/configs/salon.json" style={{ minHeight: '400px' }}></div>
        </section>
        
       
        <section style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2>Implementation</h2>
          <p>Put this to embed</p>
          
          
          <pre style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>{`<!-- Salon -->
<div data-ghl-booking="salon"></div>

<!-- Class -->
<div data-ghl-booking="class"></div>

<!-- Rental -->
<div data-ghl-booking="rental"></div>

<script src="${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}/widget.js" async></script>`}</pre>
          
          <h3> Snippet:</h3>
          <pre style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>{`<div id="ghl-booking" data-config="/configs/salon.json"></div>
<script src="${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}/widget.js" async></script>`}</pre>
        </section>
      </div>
      
     
      <Script src="/widget.js" strategy="afterInteractive" />
    </>
  );
}