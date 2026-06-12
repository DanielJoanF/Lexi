// src/components/layout/Navbar.jsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Upload, History, Settings } from 'lucide-react'
import { useState } from 'react'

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
      <nav className="sticky top-0 z-50 bg-[#FAF6EF] border-b border-[#5C5C5C]/20">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center min-h-[64px]">
            <Link href="/" className="flex items-center gap-2 py-2">
              <div className="w-10 h-10 bg-[#2B5797] rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <span className="font-semibold text-xl text-[#1A1A1A]">SiBaca</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`px-4 py-2 rounded-md transition-colors min-h-[44px] flex items-center gap-2 ${
                    pathname === href
                      ? 'bg-[#2B5797]/10 text-[#2B5797] font-medium'
                      : 'text-[#1A1A1A]/80 hover:bg-[#2B5797]/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              ))}
              <button
                onClick={() => setShowAccessibility(true)}
                className="px-4 py-2 rounded-md transition-colors min-h-[44px] flex items-center gap-2 text-[#1A1A1A]/80 hover:bg-[#2B5797]/5"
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
                className="p-3 rounded-md text-[#1A1A1A]/80"
                aria-label="Buka pengaturan aksesibilitas"
              >
                <Settings className="w-5 h-5" />
              </button>
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`p-3 rounded-md ${
                    pathname === href ? 'bg-[#2B5797]/10 text-[#2B5797]' : ''
                  }`}
                  aria-label={label}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Accessibility Panel Modal */}
      {showAccessibility && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" 
          onClick={() => setShowAccessibility(false)}
        >
          <div 
            className="bg-[#FAF6EF] rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#FAF6EF] border-b border-[#5C5C5C]/20 p-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-[#1A1A1A]">Pengaturan Aksesibilitas</h2>
              <button 
                onClick={() => setShowAccessibility(false)} 
                className="p-2 rounded-md hover:bg-[#2B5797]/10"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <p className="text-center text-[#1A1A1A]/70">
                Fitur aksesibilitas akan segera hadir
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}