// src/components/common/AccessibilityPanel.jsx
'use client'

import { useAccessibility } from '@/context/AccessibilityContext'
import { X, Type, Volume2, Contrast, Eye, Minus, Plus, Activity, Sun, Moon } from 'lucide-react'
import { useEffect } from 'react'

export default function AccessibilityPanel({ onClose }) {
  const { settings, updateSettings, availableThemes } = useAccessibility()

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = window.document.documentElement
      root.classList.remove('dark')
      if (settings.theme === 'dark') {
        root.classList.add('dark')
      }
    }
  }, [settings.theme])

  const handleFontSizeChange = (delta) => {
    const currentPercent = settings.fontSizePercent
    const newPercent = Math.min(200, Math.max(80, currentPercent + delta))
    updateSettings({ fontSizePercent: newPercent })
  }

  const handleLineHeightChange = (delta) => {
    const current = settings.lineHeight
    const newValue = Math.min(2.2, Math.max(1.2, current + delta))
    updateSettings({ lineHeight: parseFloat(newValue.toFixed(1)) })
  }

  const handleLetterSpacingChange = (delta) => {
    const current = settings.letterSpacing
    const newValue = Math.min(20, Math.max(0, current + delta))
    updateSettings({ letterSpacing: newValue })
  }

  // Style FIXED untuk panel - TIDAK AKAN BERUBAH
  const panelStyle = {
    fontSize: '16px',
    lineHeight: '1.5',
    letterSpacing: 'normal',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  }

  const labelStyle = {
    fontSize: '14px',
    fontWeight: '500',
    lineHeight: '1.4'
  }

  const valueStyle = {
    fontSize: '14px',
    fontWeight: '600'
  }

  const buttonStyle = {
    fontSize: '14px',
    fontWeight: '500',
    padding: '10px 16px'
  }

  const smallTextStyle = {
    fontSize: '12px',
    lineHeight: '1.4'
  }

  const titleStyle = {
    fontSize: '20px',
    fontWeight: '600',
    lineHeight: '1.3'
  }

  const subtitleStyle = {
    fontSize: '14px',
    lineHeight: '1.4'
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <div 
        className="bg-[var(--bg-card)] rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-[var(--border)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Pengaturan Aksesibilitas"
        style={panelStyle}
      >
        {/* Header */}
        <div className="sticky top-0 bg-[var(--bg-card)] border-b border-[var(--border)] p-5 flex justify-between items-center">
          <div>
            <h2 className="font-semibold text-[var(--text-primary)]" style={titleStyle}>Pengaturan</h2>
            <p className="text-[var(--text-muted)] mt-1" style={subtitleStyle}>Sesuaikan pengalaman membaca Anda</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition"
            aria-label="Tutup"
          >
            <X className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Theme Toggle */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[var(--text-primary)]" style={labelStyle}>
              <Contrast className="w-4 h-4" />
              <span>Mode Tampilan</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => updateSettings({ theme: 'light' })}
                className={`py-3 rounded-xl text-center font-medium transition-all flex items-center justify-center gap-2 ${
                  settings.theme === 'light'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                }`}
                style={buttonStyle}
              >
                <Sun className="w-4 h-4" />
                Terang
              </button>
              <button
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`py-3 rounded-xl text-center font-medium transition-all flex items-center justify-center gap-2 ${
                  settings.theme === 'dark'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                }`}
                style={buttonStyle}
              >
                <Moon className="w-4 h-4" />
                Gelap
              </button>
            </div>
          </div>

          {/* Font Type Toggle */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[var(--text-primary)]" style={labelStyle}>
              <Type className="w-4 h-4" />
              <span>Jenis Huruf</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => updateSettings({ fontType: 'standard' })}
                className={`py-3 rounded-xl text-center font-medium transition-all ${
                  settings.fontType === 'standard'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                }`}
                style={buttonStyle}
              >
                Standard
              </button>
              <button
                onClick={() => updateSettings({ fontType: 'dyslexic' })}
                className={`py-3 rounded-xl text-center font-medium transition-all flex items-center justify-center gap-2 ${
                  settings.fontType === 'dyslexic'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                }`}
                style={buttonStyle}
              >
                <Eye className="w-4 h-4" />
                Disleksia
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[var(--text-primary)]" style={labelStyle}>Ukuran Teks</span>
              <span className="text-[var(--primary)]" style={valueStyle}>{settings.fontSizePercent}%</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleFontSizeChange(-10)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)] transition flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="80"
                max="200"
                step="5"
                value={settings.fontSizePercent}
                onChange={(e) => updateSettings({ fontSizePercent: parseInt(e.target.value) })}
                className="flex-1 h-2 rounded-full bg-[var(--border)] accent-[var(--primary)]"
              />
              <button
                onClick={() => handleFontSizeChange(10)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)] transition flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-between text-[var(--text-muted)] px-1" style={smallTextStyle}>
              <span>Kecil</span>
              <span>Normal</span>
              <span>Besar</span>
            </div>
          </div>

          {/* Line Height */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[var(--text-primary)]" style={labelStyle}>Jarak Baris</span>
              <span className="text-[var(--primary)]" style={valueStyle}>{settings.lineHeight}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleLineHeightChange(-0.1)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)] transition flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="1.2"
                max="2.2"
                step="0.1"
                value={settings.lineHeight}
                onChange={(e) => updateSettings({ lineHeight: parseFloat(e.target.value) })}
                className="flex-1 h-2 rounded-full bg-[var(--border)] accent-[var(--primary)]"
              />
              <button
                onClick={() => handleLineHeightChange(0.1)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)] transition flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Letter Spacing */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[var(--text-primary)]" style={labelStyle}>Jarak Huruf</span>
              <span className="text-[var(--primary)]" style={valueStyle}>{settings.letterSpacing}%</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleLetterSpacingChange(-5)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)] transition flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="0"
                max="20"
                step="5"
                value={settings.letterSpacing}
                onChange={(e) => updateSettings({ letterSpacing: parseInt(e.target.value) })}
                className="flex-1 h-2 rounded-full bg-[var(--border)] accent-[var(--primary)]"
              />
              <button
                onClick={() => handleLetterSpacingChange(5)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)] transition flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* TTS Speed */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[var(--text-primary)]" style={labelStyle}>
              <Volume2 className="w-4 h-4" />
              <span>Kecepatan Suara</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[0.6, 0.8, 1.0, 1.2, 1.5].map(speed => (
                <button
                  key={speed}
                  onClick={() => updateSettings({ ttsSpeed: speed })}
                  className={`py-2 rounded-xl font-medium transition-all ${
                    settings.ttsSpeed === speed
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                  }`}
                  style={buttonStyle}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Reduce Motion */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[var(--text-primary)]" style={labelStyle}>
              <Activity className="w-4 h-4" />
              <span>Efek Visual</span>
            </div>
            <button
              onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
              className={`w-full py-3 rounded-xl font-medium transition-all ${
                settings.reduceMotion
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
              }`}
              style={buttonStyle}
            >
              {settings.reduceMotion ? 'Animasi Dimatikan' : 'Animasi Aktif'}
            </button>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                updateSettings({
                  theme: 'light',
                  fontType: 'standard',
                  fontSizePercent: 100,
                  lineHeight: 1.5,
                  letterSpacing: 0,
                  ttsSpeed: 1.0,
                  reduceMotion: false
                })
              }}
              className="flex-1 py-3 rounded-xl font-medium border-2 border-[var(--error)] text-[var(--error)] hover:bg-[var(--error)] hover:text-white transition-all"
              style={buttonStyle}
            >
              Reset
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl font-medium bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white hover:shadow-lg transition-all"
              style={buttonStyle}
            >
              Tutup
            </button>
          </div>

          <p className="text-center text-[var(--text-muted)] pt-2" style={smallTextStyle}>
            Pengaturan tersimpan otomatis
          </p>
        </div>
      </div>
    </div>
  )
}