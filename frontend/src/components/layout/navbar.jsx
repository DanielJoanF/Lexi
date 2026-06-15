// src/components/layout/Navbar.jsx - VERSI HANYA LIGHT & DARK
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Upload, LayoutDashboard, Settings, Sun, Moon, 
  Type, X, FileText, Menu
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAccessibility } from '@/context/AccessibilityContext'
import Image from 'next/image'

const navLinks = [
  { href: '/', label: 'Beranda', icon: LayoutDashboard },
  { href: '/upload', label: 'Upload', icon: Upload },
]

export default function Navbar() {
  const pathname = usePathname()
  const [showSettings, setShowSettings] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { settings, updateSettings } = useAccessibility()

  // Pilih logo berdasarkan tema
  const getLogoByTheme = () => {
    if (settings.theme === 'dark') {
      return '/images/logo1-dark2.png'  // Logo untuk mode gelap (putih)
    }
    return '/images/Logo1.png'  // Logo untuk mode terang
  }

  // Hanya 2 tema: Light dan Dark
  const themes = [
    { id: 'light', name: 'Terang', icon: Sun },
    { id: 'dark', name: 'Gelap', icon: Moon },
  ]

  const currentTheme = themes.find(t => t.id === settings.theme) || themes[0]
  const CurrentThemeIcon = currentTheme.icon

  const toggleTheme = () => {
    const newTheme = settings.theme === 'light' ? 'dark' : 'light'
    updateSettings({ theme: newTheme })
  }

  const toggleMode = () => {
    const newMode = settings.fontType === 'dyslexic' ? 'standard' : 'dyslexic'
    updateSettings({ fontType: newMode })
  }

  const getModeLabel = () => settings.fontType === 'dyslexic' ? 'Disleksia' : 'Normal'

  // Tutup mobile menu saat klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMobileMenuOpen && !e.target.closest('.mobile-menu')) {
        setIsMobileMenuOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [isMobileMenuOpen])

  // Ukuran logo lebih proporsional
  const logoSize = 80

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[var(--bg-card)] border-b border-[var(--border)] shadow-sm">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            {/* Logo - Berubah sesuai tema */}
            <Link href="/" className="flex items-center group transition-all duration-300 hover:scale-105">
              <Image 
                src={getLogoByTheme()} 
                alt="Logo Lexi" 
                width={logoSize} 
                height={logoSize} 
                className="object-contain" 
                priority 
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href
                return (
                  <Link
                    key={href}
                    href={href}
                    className="relative px-5 py-2.5 rounded-xl font-medium transition-all duration-200 group"
                  >
                    <div className={`flex items-center gap-2 transition-colors duration-200 ${
                      isActive ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                    }`}>
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </div>
                    <div className={`absolute -bottom-0.5 left-2 right-2 h-0.5 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] rounded-full transition-all duration-300 ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50 group-hover:opacity-100 group-hover:scale-x-100'
                    }`} />
                  </Link>
                )
              })}
            </div>

            {/* Right Section - Desktop */}
            <div className="hidden md:flex items-center gap-2">
              {/* Mode Toggle (Normal/Disleksia) */}
              <button
                onClick={toggleMode}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                  settings.fontType === 'dyslexic'
                    ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-md'
                    : 'bg-[var(--border)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>{getModeLabel()}</span>
              </button>

              {/* Theme Toggle (Light/Dark) */}
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium bg-[var(--border)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200"
              >
                <CurrentThemeIcon className="w-4 h-4" />
                <span>{currentTheme.name}</span>
              </button>

              {/* Settings Button */}
              <button
                onClick={() => setShowSettings(true)}
                className="p-2.5 rounded-xl bg-[var(--border)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={toggleMode}
                className={`p-2.5 rounded-xl ${
                  settings.fontType === 'dyslexic'
                    ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white'
                    : 'bg-[var(--border)]/50 text-[var(--text-secondary)]'
                }`}
              >
                <Type className="w-5 h-5" />
              </button>
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-[var(--border)]/50 text-[var(--text-secondary)]"
              >
                <CurrentThemeIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2.5 rounded-xl bg-[var(--border)]/50 text-[var(--text-secondary)]"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="mobile-menu fixed top-16 left-0 right-0 z-40 bg-[var(--bg-card)] border-b border-[var(--border)] shadow-lg md:hidden animate-fade-up">
          <div className="flex flex-col p-4 space-y-2">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--border)]/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </Link>
              )
            })}
            <button
              onClick={() => {
                setIsMobileMenuOpen(false)
                setShowSettings(true)
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-[var(--text-secondary)] hover:bg-[var(--border)]/50 transition-all duration-200"
            >
              <Settings className="w-5 h-5" />
              <span>Pengaturan</span>
            </button>
          </div>
        </div>
      )}

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </>
  )
}

// Settings Modal
function SettingsModal({ onClose }) {
  const { settings, updateSettings, resetSettings } = useAccessibility()

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="bg-[var(--bg-card)] rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-xl border border-[var(--border)]" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-white">Pengaturan</h2>
              <p className="text-white/80 text-sm mt-1">Sesuaikan pengalaman membaca Anda</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/20 transition text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
          {/* Font Size */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="font-semibold text-[var(--text-primary)]">Ukuran Teks</label>
              <span className="text-sm text-[var(--primary)] font-medium">{settings.fontSizePercent}%</span>
            </div>
            <input
              type="range"
              min="80"
              max="200"
              step="5"
              value={settings.fontSizePercent}
              onChange={(e) => updateSettings({ fontSizePercent: parseInt(e.target.value) })}
              className="w-full h-2 rounded-lg bg-[var(--border)] accent-[var(--primary)] cursor-pointer"
            />
          </div>

          {/* Line Height */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="font-semibold text-[var(--text-primary)]">Jarak Baris</label>
              <span className="text-sm text-[var(--primary)] font-medium">{settings.lineHeight}</span>
            </div>
            <input
              type="range"
              min="1.2"
              max="2.2"
              step="0.05"
              value={settings.lineHeight}
              onChange={(e) => updateSettings({ lineHeight: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg bg-[var(--border)] accent-[var(--primary)] cursor-pointer"
            />
          </div>

          {/* Letter Spacing */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="font-semibold text-[var(--text-primary)]">Jarak Huruf</label>
              <span className="text-sm text-[var(--primary)] font-medium">{settings.letterSpacing}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={settings.letterSpacing}
              onChange={(e) => updateSettings({ letterSpacing: parseInt(e.target.value) })}
              className="w-full h-2 rounded-lg bg-[var(--border)] accent-[var(--primary)] cursor-pointer"
            />
          </div>

          {/* TTS Speed */}
          <div>
            <label className="block font-semibold text-[var(--text-primary)] mb-3">Kecepatan Suara</label>
            <div className="grid grid-cols-5 gap-2">
              {[0.6, 0.8, 1.0, 1.2, 1.5].map(speed => (
                <button
                  key={speed}
                  onClick={() => updateSettings({ ttsSpeed: speed })}
                  className={`py-2 rounded-xl font-medium transition-all ${
                    settings.ttsSpeed === speed
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--border)]/50 text-[var(--text-secondary)] hover:bg-[var(--border)]'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)]">
            <p className="text-sm text-[var(--text-muted)] mb-2">Preview:</p>
            <p className="reader-content text-[var(--text-primary)]">
              Ini adalah contoh teks dengan pengaturan Anda.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border)] p-4 flex gap-3">
          <button onClick={resetSettings} className="flex-1 py-2.5 rounded-xl font-medium border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all">
            Reset
          </button>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl font-medium bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white hover:shadow-lg transition-all">
            Tutup
          </button>
        </div>

        <p className="text-center text-xs text-[var(--text-muted)] pb-4">
          Pengaturan tersimpan otomatis
        </p>
      </div>
    </div>
  )
}