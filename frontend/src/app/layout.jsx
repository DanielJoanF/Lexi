// src/app/layout.jsx
import { AccessibilityProvider } from '@/context/AccessibilityContext'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import SkipToContent from '@/components/common/SkipToContent'
import './globals.css'

export const metadata = {
  title: 'Lexi - AI Pendamping Aksesibilitas Membaca',
  description: 'Aplikasi pendamping membaca untuk siswa dengan disleksia dan kesulitan belajar lainnya',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col">
        <AccessibilityProvider>
          <SkipToContent />
          <Navbar />
          <main id="main-content" className="flex-grow" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </AccessibilityProvider>
      </body>
    </html>
  )
}