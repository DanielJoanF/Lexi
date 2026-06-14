// src/components/layout/Navbar.jsx - Dengan logo dari public/images/Logo1.png
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Upload, LayoutDashboard, Settings, Sun, Moon, 
  Contrast, Type, Sparkles, ChevronDown, X, FileText
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useAccessibility } from '@/context/AccessibilityContext'
import Image from 'next/image'

const navLinks = [
  { href: '/', label: 'Beranda', icon: LayoutDashboard },
  { href: '/upload', label: 'Upload', icon: Upload },
]

export default function Navbar() {
  const pathname = usePathname()
  const [showSettings, setShowSettings] = useState(false)
  const [showThemeDropdown, setShowThemeDropdown] = useState(false)
  const [showModeDropdown, setShowModeDropdown] = useState(false)
  const { settings, updateSettings } = useAccessibility()
  const themeDropdownRef = useRef(null)
  const modeDropdownRef = useRef(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(event.target)) {
        setShowThemeDropdown(false)
      }
      if (modeDropdownRef.current && !modeDropdownRef.current.contains(event.target)) {
        setShowModeDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const themes = [
    { id: 'light', name: 'Terang', icon: Sun, iconColor: 'text-amber-500' },
    { id: 'dark', name: 'Gelap', icon: Moon, iconColor: 'text-indigo-400' },
    { id: 'high-contrast', name: 'Kontras', icon: Contrast, iconColor: 'text-green-400' },
  ]

  const modes = [
    { id: 'standard', name: 'Normal', icon: Type, description: 'Font standar' },
    { id: 'dyslexic', name: 'Disleksia', icon: FileText, description: 'Font OpenDyslexic' },
  ]

  const currentTheme = themes.find(t => t.id === settings.theme) || themes[0]
  const CurrentThemeIcon = currentTheme.icon
  const currentMode = modes.find(m => m.id === settings.fontType) || modes[0]

  const toggleTheme = (themeId) => {
    updateSettings({ theme: themeId })
    setShowThemeDropdown(false)
  }

  const toggleMode = (modeId) => {
    updateSettings({ fontType: modeId })
    setShowModeDropdown(false)
  }

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[var(--bg-card)] border-b border-[var(--border)] shadow-sm">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            {/* Logo Area - Menggunakan logo dari public/images/Logo1.png */}
            <Link 
              href="/" 
              className="flex items-center group transition-all duration-300 hover:scale-105"
              aria-label="Beranda"
            >
              <Image
                src="/images/Logo1.png"
                alt="Logo Lexi"
                width={70}
                height={70}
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
                      isActive
                        ? 'text-[var(--primary)]'
                        : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                    }`}>
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </div>
                    {/* Underline effect */}
                    <div className={`absolute -bottom-0.5 left-2 right-2 h-0.5 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] rounded-full transition-all duration-300 ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50 group-hover:opacity-100 group-hover:scale-x-100'
                    }`} />
                  </Link>
                )
              })}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2">
              {/* Mode Dropdown */}
              <div className="relative" ref={modeDropdownRef}>
                <button
                  onClick={() => setShowModeDropdown(!showModeDropdown)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                    settings.fontType === 'dyslexic'
                      ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white shadow-md'
                      : 'bg-[var(--border)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)]'
                  }`}
                  aria-label="Pilih mode membaca"
                >
                  <Type className="w-4 h-4" />
                  <span>{currentMode.name}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showModeDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showModeDropdown && (
                  <div className="absolute top-full right-0 mt-2 w-44 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-lg overflow-hidden z-50 animate-fade-up">
                    {modes.map((mode) => {
                      const ModeIcon = mode.icon
                      return (
                        <button
                          key={mode.id}
                          onClick={() => toggleMode(mode.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 ${
                            settings.fontType === mode.id
                              ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--border)]/50'
                          }`}
                        >
                          <ModeIcon className="w-4 h-4" />
                          <div className="text-left">
                            <div className="font-medium">{mode.name}</div>
                            <div className="text-xs text-[var(--text-muted)]">{mode.description}</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Theme Dropdown */}
              <div className="relative" ref={themeDropdownRef}>
                <button
                  onClick={() => setShowThemeDropdown(!showThemeDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium bg-[var(--border)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] transition-all duration-200"
                  aria-label="Pilih tema"
                >
                  <CurrentThemeIcon className={`w-4 h-4 ${currentTheme.iconColor || ''}`} />
                  <span>{currentTheme.name}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showThemeDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showThemeDropdown && (
                  <div className="absolute top-full right-0 mt-2 w-40 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-lg overflow-hidden z-50 animate-fade-up">
                    {themes.map((theme) => {
                      const ThemeIcon = theme.icon
                      return (
                        <button
                          key={theme.id}
                          onClick={() => toggleTheme(theme.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 ${
                            settings.theme === theme.id
                              ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--border)]/50'
                          }`}
                        >
                          <ThemeIcon className={`w-4 h-4 ${theme.iconColor || ''}`} />
                          <span>{theme.name}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Settings Button */}
              <button
                onClick={() => setShowSettings(true)}
                className="p-2.5 rounded-xl bg-[var(--border)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] transition-all duration-200"
                aria-label="Pengaturan"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </>
  )
}

// Settings Modal Component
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-[var(--bg-card)] rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-xl border border-[var(--border)] animate-fade-up" onClick={(e) => e.stopPropagation()}>
        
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
            <div className="flex justify-between text-xs text-[var(--text-muted)] mt-1">
              <span>Kecil</span>
              <span>Normal</span>
              <span>Besar</span>
            </div>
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
              <span className="text-sm text-[var(--primary)] font-medium">{Math.round(settings.letterSpacing * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={settings.letterSpacing * 100}
              onChange={(e) => updateSettings({ letterSpacing: parseInt(e.target.value) / 100 })}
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
            <p 
              className="text-[var(--text-primary)] leading-relaxed"
              style={{
                fontSize: `${Math.round(16 * (settings.fontSizePercent / 100))}px`,
                lineHeight: settings.lineHeight,
                letterSpacing: `${settings.letterSpacing}em`
              }}
            >
              Ini adalah contoh teks dengan pengaturan Anda.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border)] p-4 flex gap-3">
          <button
            onClick={resetSettings}
            className="flex-1 py-2.5 rounded-xl font-medium border-2 border-[var(--error)] text-[var(--error)] hover:bg-[var(--error)] hover:text-white transition-all"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl font-medium bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white hover:shadow-lg transition-all"
          >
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