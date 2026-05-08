import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MY WEB STUDIO — Premium Web Design',
  description: 'A professional web designer crafting high-performance, visually striking websites for ambitious businesses — delivered in under 14 days.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
