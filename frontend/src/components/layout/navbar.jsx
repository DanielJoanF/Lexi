// src/components/layout/Navbar.jsx
'use client'

import Link from 'next/link'
import Image from 'next/image' // Ditambahkan untuk mendukung logo gambar kustom
import { usePathname } from 'next/navigation'
import { BookOpen, Upload, Settings, MessageCircle } from 'lucide-react' // Mengeluarkan History icon karena sudah dihapus
import { useState } from 'react'
import AccessibilityPanel from '@/components/common/AccessibilityPanel'
import { useChat } from '@/context/ChatContext'

// Daftar navigasi utama - Bersih dari menu Riwayat
const navLinks = [
  { href: '/', label: 'Beranda', icon: BookOpen },
  { href: '/upload', label: 'Upload', icon: Upload },
]

export default function Navbar() {
  const pathname = usePathname()
  const [showAccessibility, setShowAccessibility] = useState(false)
  const { isOpen: chatOpen, openChat } = useChat()

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[var(--color-bg)] border-b border-[var(--color-secondary)]/20 transition-colors">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center min-h-[64px]">
            {/* LOGO AREA - Menggunakan Image Komponen */}
            <Link href="/" className="flex items-center gap-2 py-2 min-h-touch">
              <Image 
                src="/images/Logo.png" // Me-refer otomatis ke folder frontend/public/logo.png
                alt="Lexi Logo"
                width={50} // Ukuran pixel disesuaikan dengan tinggi navbar
                height={50}
                className="object-contain dark:invert transition-all" // dark:invert menjaga logo tetap kontras di mode gelap
                priority
              />
              <span className="font-semibold text-xl text-text font-atkinson">Lexi</span>
            </Link>

            {/* DESKTOP MENU */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`px-4 py-2 rounded-md transition-colors min-h-[44px] flex items-center gap-2 ${
                    pathname === href
                      ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium'
                      : 'text-[var(--color-text)]/80 hover:bg-[var(--color-primary)]/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              ))}
              {/* Tombol Chat */}
              <button
                onClick={() => openChat()}
                className={`px-4 py-2 rounded-md transition-colors min-h-[44px] flex items-center gap-2 ${
                  chatOpen
                    ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium'
                    : 'text-[var(--color-text)]/80 hover:bg-[var(--color-primary)]/5'
                }`}
                aria-label="Buka chat Lexi AI"
                aria-expanded={chatOpen}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat AI</span>
              </button>

              {/* Tombol Aksesibilitas */}
              <button
                onClick={() => setShowAccessibility(true)}
                className="px-4 py-2 rounded-md transition-colors min-h-[44px] flex items-center gap-2 text-[var(--color-text)]/80 hover:bg-[var(--color-primary)]/5"
                aria-label="Buka pengaturan aksesibilitas"
              >
                <Settings className="w-4 h-4" />
                <span>Aksesibilitas</span>
              </button>
            </div>

            {/* MOBILE MENU */}
            <div className="md:hidden flex gap-1">
              {/* Chat — mobile */}
              <button
                onClick={() => openChat()}
                className="p-3 rounded-md text-[var(--color-text)]/80 flex items-center min-h-[44px] relative"
                aria-label="Buka chat Lexi AI"
              >
                <MessageCircle className="w-5 h-5" />
                {!chatOpen && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--color-primary)]" />
                )}
              </button>

              {/* Aksesibilitas — mobile */}
              <button
                onClick={() => setShowAccessibility(true)}
                className="p-3 rounded-md text-[var(--color-text)]/80 min-h-[44px]"
                aria-label="Buka pengaturan aksesibilitas"
              >
                <Settings className="w-5 h-5" />
              </button>
              {/* Link navigasi — mobile */}
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`p-3 rounded-md flex items-center min-h-[44px] transition-colors ${
                    pathname === href ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-[var(--color-text)]/80'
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
        <AccessibilityPanel onClose={() => setShowAccessibility(false)} />
      )}
      {/* ChatWindow dirender di ChatWindowPortal (layout.jsx), bukan di sini */}
    </>
  )
}