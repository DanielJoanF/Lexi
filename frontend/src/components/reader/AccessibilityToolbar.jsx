// src/components/reader/AccessibilityToolbar.jsx
'use client'

import { useState } from 'react'
import { useAccessibility } from '@/context/AccessibilityContext'
import {
  Type,
  Volume2,
  Contrast,
  Eye,
  ChevronRight,
  Minus,
  Plus,
  X
} from 'lucide-react'

export default function AccessibilityToolbar() {
  const [isExpanded, setIsExpanded] = useState(true)
  const { settings, updateSettings } = useAccessibility()

  const handleFontSizeChange = (delta) => {
    const newPercent = Math.min(200, Math.max(100, settings.fontSizePercent + delta))
    updateSettings({ fontSizePercent: newPercent })
  }

  const toggleFontType = (value) => {
    updateSettings({ fontType: value })
  }

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'high-contrast']
    const current = themes.indexOf(settings.theme)
    const next = themes[(current + 1) % themes.length]
    updateSettings({ theme: next })
  }

  const themeLabel = {
    light: '☀ Terang',
    dark: '🌙 Gelap',
    'high-contrast': '⬛ Kontras',
  }[settings.theme]

  return (
    <div
      className={`fixed right-0 top-1/3 z-40 transition-transform duration-300 ${
        isExpanded ? 'translate-x-0' : 'translate-x-[calc(100%-48px)]'
      }`}
    >
      <div className="flex">
        {/* Tab toggle */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-12 h-12 bg-[var(--color-primary)] text-white rounded-l-xl flex items-center justify-center shadow-lg hover:bg-[var(--color-primary)]/90 transition"
          aria-label={isExpanded ? 'Tutup panel aksesibilitas' : 'Buka panel aksesibilitas'}
          aria-expanded={isExpanded}
        >
          <ChevronRight className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>

        {/* Panel */}
        <div className="w-72 bg-[var(--color-bg)] border border-[var(--color-secondary)]/20 rounded-l-2xl shadow-xl p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-[var(--color-text)]">Aksesibilitas</h3>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 text-[var(--color-text)]/50 hover:text-[var(--color-text)] rounded"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Jenis Huruf */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--color-text)]/70 flex items-center gap-1">
              <Type className="w-3.5 h-3.5" /> Jenis Huruf
            </label>
            <div className="flex gap-2">
              {[
                { value: 'standard', label: 'Standard', icon: Type },
                { value: 'dyslexic', label: 'Dyslexic', icon: Eye },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => toggleFontType(opt.value)}
                  className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-sm transition border ${
                    settings.fontType === opt.value
                      ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                      : 'bg-[var(--color-secondary)]/10 text-[var(--color-text)]/70 border-transparent hover:bg-[var(--color-secondary)]/20'
                  }`}
                >
                  <opt.icon className="w-3.5 h-3.5" />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ukuran Teks */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--color-text)]/70">
              Ukuran Teks: {settings.fontSizePercent}%
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleFontSizeChange(-10)}
                className="p-1.5 bg-[var(--color-secondary)]/10 rounded-lg hover:bg-[var(--color-secondary)]/20 transition"
                aria-label="Perkecil teks"
              >
                <Minus className="w-4 h-4 text-[var(--color-text)]" />
              </button>
              <input
                type="range"
                min="100"
                max="200"
                step="10"
                value={settings.fontSizePercent}
                onChange={(e) => updateSettings({ fontSizePercent: parseInt(e.target.value) })}
                className="flex-1 accent-[var(--color-primary)]"
                aria-label="Ukuran teks"
              />
              <button
                onClick={() => handleFontSizeChange(10)}
                className="p-1.5 bg-[var(--color-secondary)]/10 rounded-lg hover:bg-[var(--color-secondary)]/20 transition"
                aria-label="Perbesar teks"
              >
                <Plus className="w-4 h-4 text-[var(--color-text)]" />
              </button>
            </div>
          </div>

          {/* Kecepatan TTS */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--color-text)]/70 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" /> Kecepatan Suara
            </label>
            <div className="flex gap-1.5">
              {['0.8', '1.0', '1.2', '1.5'].map(speed => (
                <button
                  key={speed}
                  onClick={() => updateSettings({ ttsSpeed: parseFloat(speed) })}
                  className={`flex-1 py-1.5 rounded-lg text-xs transition border ${
                    settings.ttsSpeed === parseFloat(speed)
                      ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                      : 'bg-[var(--color-secondary)]/10 text-[var(--color-text)]/70 border-transparent hover:bg-[var(--color-secondary)]/20'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Mode Tampilan */}
          <button
            onClick={cycleTheme}
            className="w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm transition bg-[var(--color-secondary)]/10 hover:bg-[var(--color-secondary)]/20 text-[var(--color-text)] border border-[var(--color-secondary)]/20"
          >
            <Contrast className="w-4 h-4" />
            Mode: {themeLabel}
          </button>
        </div>
      </div>
    </div>
  )
}