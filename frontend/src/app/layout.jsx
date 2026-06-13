// src/app/layout.jsx
import { AccessibilityProvider } from '@/context/AccessibilityContext'
import { ChatProvider } from '@/context/ChatContext'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import SkipToContent from '@/components/common/SkipToContent'
import ChatWindowPortal from '@/components/chat/ChatWindowPortal'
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400;1,700&family=Lexend:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen flex flex-col">
        <AccessibilityProvider>
          <ChatProvider>
            <SkipToContent />
            <Navbar />
            <main id="main-content" className="flex-grow" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            {/* ChatWindow dirender di sini agar satu tree dengan semua halaman */}
            <ChatWindowPortal />
          </ChatProvider>
        </AccessibilityProvider>
      </body>
    </html>
  )
}