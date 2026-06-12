// src/components/common/AccessibilityPanel.jsx
'use client'

import { useAccessibility } from '@/context/AccessibilityContext'
import { X, Type, Volume2, Contrast, Eye, Minus, Plus } from 'lucide-react'
import { useEffect } from 'react'

export default function AccessibilityPanel({ onClose }) {
  const { settings, updateSettings, availableThemes } = useAccessibility()

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleFontSizeChange = (delta) => {
    const currentPercent = settings.fontSizePercent
    const newPercent = Math.min(200, Math.max(100, currentPercent + delta))
    updateSettings({ fontSizePercent: newPercent })
  }

  const handleLineHeightChange = (delta) => {
    const current = settings.lineHeight
    const newValue = Math.min(2.0, Math.max(1.3, current + delta))
    updateSettings({ lineHeight: newValue })
  }

  const handleLetterSpacingChange = (delta) => {
    const current = settings.letterSpacing
    const newValue = Math.min(0.2, Math.max(0.05, current + delta))
    updateSettings({ letterSpacing: newValue })
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <div 
        className="bg-[var(--color-bg)] rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Pengaturan Aksesibilitas"
      >
        <div className="sticky top-0 bg-[var(--color-bg)] border-b border-[var(--color-secondary)]/20 p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Pengaturan Aksesibilitas</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-[var(--color-primary)]/10"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Theme Toggle */}
          <div className="space-y-3">
            <label className="font-medium flex items-center gap-2">
              <Contrast className="w-4 h-4" />
              Mode Tampilan
            </label>
            <div className="grid grid-cols-3 gap-2">
              {availableThemes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => updateSettings({ theme: theme.id })}
                  className={`p-3 rounded-md text-center transition-colors ${
                    settings.theme === theme.id
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20'
                  }`}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Font Type Toggle */}
          <div className="space-y-3">
            <label className="font-medium flex items-center gap-2">
              <Type className="w-4 h-4" />
              Jenis Huruf
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => updateSettings({ fontType: 'standard' })}
                className={`p-3 rounded-md text-center transition-colors ${
                  settings.fontType === 'standard'
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20'
                }`}
              >
                Standard
              </button>
              <button
                onClick={() => updateSettings({ fontType: 'dyslexic' })}
                className={`p-3 rounded-md text-center transition-colors flex items-center justify-center gap-2 ${
                  settings.fontType === 'dyslexic'
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20'
                }`}
              >
                <Eye className="w-4 h-4" />
                Dyslexic
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-3">
            <label className="font-medium">Ukuran Teks: {settings.fontSizePercent}%</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleFontSizeChange(-10)}
                className="p-2 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 min-w-touch"
                aria-label="Perkecil teks"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="100"
                max="200"
                step="10"
                value={settings.fontSizePercent}
                onChange={(e) => updateSettings({ fontSizePercent: parseInt(e.target.value) })}
                className="flex-1"
                aria-label="Slider ukuran teks"
              />
              <button
                onClick={() => handleFontSizeChange(10)}
                className="p-2 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 min-w-touch"
                aria-label="Perbesar teks"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Line Height */}
          <div className="space-y-3">
            <label className="font-medium">Jarak Baris: {settings.lineHeight.toFixed(1)}</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleLineHeightChange(-0.1)}
                className="p-2 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 min-w-touch"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="1.3"
                max="2.0"
                step="0.1"
                value={settings.lineHeight}
                onChange={(e) => updateSettings({ lineHeight: parseFloat(e.target.value) })}
                className="flex-1"
              />
              <button
                onClick={() => handleLineHeightChange(0.1)}
                className="p-2 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 min-w-touch"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Letter Spacing */}
          <div className="space-y-3">
            <label className="font-medium">Jarak Huruf: {(settings.letterSpacing * 100).toFixed(0)}%</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleLetterSpacingChange(-0.01)}
                className="p-2 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 min-w-touch"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="0.05"
                max="0.2"
                step="0.01"
                value={settings.letterSpacing}
                onChange={(e) => updateSettings({ letterSpacing: parseFloat(e.target.value) })}
                className="flex-1"
              />
              <button
                onClick={() => handleLetterSpacingChange(0.01)}
                className="p-2 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 min-w-touch"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* TTS Speed */}
          <div className="space-y-3">
            <label className="font-medium flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              Kecepatan Suara: {settings.ttsSpeed}x
            </label>
            <div className="flex gap-2">
              {[0.8, 1.0, 1.2, 1.5].map(speed => (
                <button
                  key={speed}
                  onClick={() => updateSettings({ ttsSpeed: speed })}
                  className={`flex-1 p-2 rounded-md transition-colors ${
                    settings.ttsSpeed === speed
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--color-secondary)]/20">
            <button
              onClick={() => {
                updateSettings({
                  theme: 'light',
                  fontType: 'standard',
                  fontSizePercent: 100,
                  lineHeight: 1.6,
                  letterSpacing: 0.08,
                  ttsSpeed: 1.0,
                })
              }}
              className="w-full p-3 rounded-md bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20"
            >
              Reset ke Default
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}