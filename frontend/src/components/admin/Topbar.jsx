// src/components/admin/Topbar.jsx
'use client'

import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'

const pageTitles = {
  '/admin/dashboard': 'Dashboard',
  '/admin/dokumen': 'Dokumen',
  '/admin/pengguna': 'Pengguna',
  '/admin/pengaturan': 'Pengaturan',
}

export default function Topbar({ onMenuToggle }) {
  const pathname = usePathname()
  const title = pageTitles[pathname] || 'Dashboard'
  const adminUser = typeof window !== 'undefined'
    ? sessionStorage.getItem('lexi_admin_user') || 'admin'
    : 'admin'

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left — Hamburger + Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors md:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#2D3142]">{title}</h1>
            <p className="text-xs text-gray-400 mt-0.5">Panel Admin Lexi</p>
          </div>
        </div>

        {/* Right — Avatar */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #06B6D4)' }}
            >
              {adminUser.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-[#2D3142]">{adminUser}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
