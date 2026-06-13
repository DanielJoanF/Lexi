// src/components/layout/navbar.jsx
'use client'

import Link from 'next/link'
import Image from 'next/image' // Ditambahkan untuk mendukung logo gambar kustom
import { usePathname } from 'next/navigation'
import { BookOpen, Upload, Settings } from 'lucide-react' // Mengeluarkan History icon karena sudah dihapus
import { useState } from 'react'
import AccessibilityPanel from '@/components/common/AccessibilityPanel'

// Daftar navigasi utama - Bersih dari menu Riwayat
const navLinks = [
  { href: '/', label: 'Beranda', icon: BookOpen },
  { href: '/upload', label: 'Upload', icon: Upload },
]

export default function Navbar() {
  const pathname = usePathname()
  const [showAccessibility, setShowAccessibility] = useState(false)

  return (
    <>
      <nav className="sticky top-0 z-50 bg-bg border-b border-secondary/20 transition-colors">
        <div className="max-w-container mx-auto px-4 sm:px-6">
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

            {/* MOBILE MENU */}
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