// src/components/layout/navbar.jsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Upload, History, Settings } from 'lucide-react'
import { useState } from 'react'
import AccessibilityPanel from '@/components/common/AccessibilityPanel'

const navLinks = [
  { href: '/', label: 'Beranda', icon: BookOpen },
  { href: '/upload', label: 'Upload', icon: Upload },
  { href: '/history', label: 'Riwayat', icon: History },
]

export default function Navbar() {
  const pathname = usePathname()
  const [showAccessibility, setShowAccessibility] = useState(false)

  return (
    <>
      <nav className="sticky top-0 z-50 bg-bg border-b border-secondary/20 transition-colors">
        <div className="max-w-container mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center min-h-[64px]">
            <Link href="/" className="flex items-center gap-2 py-2">
              <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-xl">L</span>
              </div>
              <span className="font-semibold text-xl text-text">Lexi</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`px-4 py-2 rounded-md transition-colors min-h-touch flex items-center gap-2 ${
                    pathname === href
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-text/80 hover:bg-primary/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              ))}
              <button
                onClick={() => setShowAccessibility(true)}
                className="px-4 py-2 rounded-md transition-colors min-h-touch flex items-center gap-2 text-text/80 hover:bg-primary/5"
                aria-label="Buka pengaturan aksesibilitas"
              >
                <Settings className="w-4 h-4" />
                <span>Aksesibilitas</span>
              </button>
            </div>

            {/* Mobile menu */}
            <div className="md:hidden flex gap-1">
              <button
                onClick={() => setShowAccessibility(true)}
                className="p-3 rounded-md text-text/80 flex items-center gap-2 min-h-touch"
                aria-label="Buka pengaturan aksesibilitas"
              >
                <Settings className="w-5 h-5" />
                <span className="sr-only">Aksesibilitas</span>
              </button>
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`p-3 rounded-md flex items-center gap-2 min-h-touch transition-colors ${
                    pathname === href ? 'bg-primary/10 text-primary' : 'text-text/80'
                  }`}
                  aria-label={label}
                >
                  <Icon className="w-5 h-5" />
                  <span className="sr-only">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Accessibility Panel Modal */}
      {showAccessibility && (
        <AccessibilityPanel onClose={() => setShowAccessibility(false)} />
      )}
    </>
  )
}