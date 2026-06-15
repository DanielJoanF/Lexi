// frontend/src/context/AccessibilityContext.jsx
'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const AccessibilityContext = createContext()

// INI YANG DIUBAH - DEFAULT SETTINGS
const DEFAULT_SETTINGS = {
  theme: 'light',        // ← Sudah light (default)
  fontType: 'standard',  // 'standard' or 'dyslexic'
  fontSizePercent: 100,
  lineHeight: 1.5,
  letterSpacing: 0,
  ttsSpeed: 1.0,
  reduceMotion: false,
}

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('lexi_accessibility')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      } catch (e) {}
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    
    localStorage.setItem('lexi_accessibility', JSON.stringify(settings))
    
    const root = document.documentElement
    const body = document.body
    
    // Apply theme ke HTML
    root.classList.remove('dark')
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    }
    // Jika theme === 'light', tidak ada class yang ditambahkan (default)
    
    // Apply dyslexic font
    if (settings.fontType === 'dyslexic') {
      root.classList.add('font-dyslexic')
    } else {
      root.classList.remove('font-dyslexic')
    }
    
    // Hapus inline styles dari body yang memengaruhi seluruh UI
    body.style.fontSize = ''
    body.style.lineHeight = ''
    body.style.letterSpacing = ''

    // Set CSS variables di :root untuk dipakai oleh .reader-content saja
    const fontSize = `${Math.round(16 * (settings.fontSizePercent / 100))}px`
    root.style.setProperty('--accessibility-font-size', fontSize)
    root.style.setProperty('--accessibility-line-height', settings.lineHeight)
    root.style.setProperty('--accessibility-letter-spacing', `${settings.letterSpacing / 100}em`)
    
  }, [settings, isLoaded])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)  // Reset ke light mode
  }

  const availableThemes = [
    { id: 'light', name: 'Terang' },
    { id: 'dark', name: 'Gelap' },
  ]

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings, availableThemes }}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext)
  if (!context) throw new Error('useAccessibility must be used within AccessibilityProvider')
  return context
}