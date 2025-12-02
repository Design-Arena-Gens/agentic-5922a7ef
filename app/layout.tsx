import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Camel Weighbridge System',
  description: 'Weight tracking system for cargo',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
