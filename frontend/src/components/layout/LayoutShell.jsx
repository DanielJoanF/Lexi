// src/components/layout/LayoutShell.jsx
// Wrapper yang menyembunyikan Navbar, Footer, dan Chat di halaman admin
'use client'

import { usePathname } from 'next/navigation'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import SkipToContent from '@/components/common/SkipToContent'
import ChatWindowPortal from '@/components/chat/ChatWindowPortal'

export default function LayoutShell({ children }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  if (isAdmin) {
    // Admin pages: render children only, no Navbar/Footer/Chat
    return <>{children}</>
  }

  // Public pages: render full shell
  return (
    <>
      <SkipToContent />
      <Navbar />
      <main id="main-content" className="flex-grow" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <ChatWindowPortal />
    </>
  )
}
