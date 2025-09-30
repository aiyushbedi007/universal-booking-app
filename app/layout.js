import '../styles/globals.css'

export const metadata = {
  title: 'Universal Booking Platform',
  description: 'A universal booking platform that powers diverse verticals - from salons and classes to rentals and beyond.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}