// src/components/admin/Sidebar.jsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText, Users, Settings, LogOut, X } from 'lucide-react'
import Image from 'next/image'
import { useAccessibility } from '@/context/AccessibilityContext'

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/dokumen', label: 'Dokumen', icon: FileText },
]

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname()
  const { settings } = useAccessibility()
  const isHighContrast = settings.theme === 'high-contrast'

  // High contrast styles
  const sidebarBg = isHighContrast ? '#000000' : '#1E293B'
  const borderColor = isHighContrast ? '#FFFF00' : '#334155'
  const activeBg = isHighContrast ? '#FFFF00' : '#FFD166'
  const activeText = isHighContrast ? '#000000' : '#1E293B'
  const inactiveText = isHighContrast ? '#FFFFFF' : '#94A3B8'
  const hoverBg = isHighContrast ? '#1A1A1A' : 'rgba(51, 65, 85, 0.4)'
  const iconColor = isHighContrast ? '#FFFFFF' : '#64748B'
  const iconActiveColor = isHighContrast ? '#000000' : '#1E293B'

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[260px] flex flex-col transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static md:z-auto`}
        style={{ backgroundColor: sidebarBg }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: `1px solid ${borderColor}` }}>
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <Image
              src="/images/logo1-dark2.png"
<<<<<<< HEAD
              alt="SiBaca Logo"
=======
              alt="Lexi Logo"
>>>>>>> origin/feature/aksesbilitaspanel
              width={100}
              height={40}
              className="object-contain"
              priority
            />
          </Link>
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg transition-colors"
            style={{ color: inactiveText }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group"
                style={{
                  backgroundColor: isActive ? activeBg : 'transparent',
                  color: isActive ? activeText : inactiveText,
                }}
              >
                <Icon
                  className="w-5 h-5"
                  style={{
                    color: isActive ? iconActiveColor : iconColor,
                  }}
                />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer — Logout */}
        <div className="px-3 py-4" style={{ borderTop: `1px solid ${borderColor}` }}>
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
            style={{ color: inactiveText }}
          >
            <LogOut className="w-5 h-5" style={{ color: inactiveText }} />
            <span>Keluar</span>
          </Link>
        </div>
      </aside>
    </>
  )
}