import { AccessibilityProvider } from '@/context/AccessibilityContext'
import { ChatProvider } from '@/context/ChatContext'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import SkipToContent from '@/components/common/SkipToContent'
import ChatWindowPortal from '@/components/chat/ChatWindowPortal'
import './globals.css'

export const metadata = {
  title: 'Lexi — Pendamping Membaca AI untuk Disleksia',
  description: 'Lexi membantu penderita disleksia, low vision, dan ADHD membaca dengan lebih mudah. AI penyederhanaan bahasa, font OpenDyslexic, dan text-to-speech. Gratis tanpa daftar.',
  keywords: 'disleksia, membaca, AI, text to speech, asisten membaca, aksesibilitas',
  authors: [{ name: 'Lexi Team' }],
  creator: 'Lexi',
  publisher: 'Lexi',
  robots: 'index, follow',
  openGraph: {
    title: 'Lexi - AI Reading Assistant untuk Disleksia',
    description: 'Bantu anak dengan disleksia membaca lebih mudah dengan teknologi AI.',
    type: 'website',
    locale: 'id_ID',
  },
  icons: {
    icon: '/favicon.ico',
  },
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
        <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet" />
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
            <ChatWindowPortal />
          </ChatProvider>
        </AccessibilityProvider>
      </body>
    </html>
  )
}