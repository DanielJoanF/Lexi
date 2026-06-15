// src/app/admin/layout.jsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Sidebar from '@/components/admin/Sidebar'
import Topbar from '@/components/admin/Topbar'
import { ToastProvider } from '@/components/admin/Toast'

export default function AdminLayout({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authStatus, setAuthStatus] = useState('checking') // 'checking' | 'authed' | 'unauthed'

  const isLoginPage = pathname === '/admin/login'

  useEffect(() => {
    const isAuthed = sessionStorage.getItem('lexi_admin_auth') === 'true'

    if (isLoginPage) {
      // Di halaman login: jika sudah auth, redirect ke dashboard
      if (isAuthed) router.replace('/admin/dashboard')
      else setAuthStatus('unauthed')
    } else {
      // Di halaman admin lainnya: jika belum auth, redirect ke login
      if (!isAuthed) {
        router.replace('/admin/login')
      } else {
        setAuthStatus('authed')
      }
    }
  }, [isLoginPage, router])

  // ── Login page: render tanpa Sidebar/Topbar ──
  if (isLoginPage) {
    return (
      <ToastProvider>
        {children}
      </ToastProvider>
    )
  }

  // ── Protected pages: tampilkan spinner saat cek sesi ──
  if (authStatus !== 'authed') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5F7FA]">
        <div className="w-10 h-10 border-4 border-[#4F46E5]/20 border-t-[#4F46E5] rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <ToastProvider>
      <div className="flex h-screen bg-[#FFFDF7] overflow-hidden">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Topbar onMenuToggle={() => setSidebarOpen(prev => !prev)} />

          <main className="flex-1 overflow-y-auto">
            <div className="p-6 max-w-[1400px] mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
