// src/app/layout.jsx
import { AccessibilityProvider } from '../context/AccessibilityContext'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import SkipToContent from '../components/common/SkipToContent'
import './globals.css'

export const metadata = {
  title: 'Lexi - AI Pendamping Aksesibilitas Membaca',
  description: 'Aplikasi pendamping membaca untuk siswa dengan disleksia dan kesulitan belajar lainnya',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes',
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