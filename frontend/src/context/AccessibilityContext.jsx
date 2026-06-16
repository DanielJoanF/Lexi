// frontend/src/context/AccessibilityContext.jsx
'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

const AccessibilityContext = createContext()

const DEFAULT_SETTINGS = {
  theme: 'light',
  fontType: 'standard',
  fontSizePercent: 100,
  lineHeight: 1.5,
  letterSpacing: 0,
  ttsSpeed: 1.0,
  reduceMotion: false,
}

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [isLoaded, setIsLoaded] = useState(false)
  const pathname = usePathname()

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
    const isAdmin = pathname?.startsWith('/admin')
    
    // 1. Apply theme (keep dark mode if set, or keep it standard light/dark)
    root.classList.remove('dark')
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    }
    
    // 2. Apply dyslexic font (only if not admin)
    if (settings.fontType === 'dyslexic' && !isAdmin) {
      root.classList.add('font-dyslexic')
    } else {
      root.classList.remove('font-dyslexic')
    }
    
    // 3. Apply reduce motion (only if not admin)
    if (settings.reduceMotion && !isAdmin) {
      root.classList.add('reduce-motion')
    } else {
      root.classList.remove('reduce-motion')
    }
    
    // 4. Hitung nilai aksesibilitas
    const fontSize = Math.round(16 * (settings.fontSizePercent / 100))
    const lineHeight = settings.lineHeight
    const letterSpacing = settings.letterSpacing / 100
    
    // 5. Set CSS variables and body style (or clear if admin)
    if (isAdmin) {
      root.style.removeProperty('--accessibility-font-size')
      root.style.removeProperty('--accessibility-line-height')
      root.style.removeProperty('--accessibility-letter-spacing')
      body.style.fontSize = ''
      body.style.lineHeight = ''
      body.style.letterSpacing = ''
    } else {
      root.style.setProperty('--accessibility-font-size', `${fontSize}px`)
      root.style.setProperty('--accessibility-line-height', lineHeight)
      root.style.setProperty('--accessibility-letter-spacing', `${letterSpacing}em`)
      
      // 6. Apply langsung ke body untuk semua elemen
      body.style.fontSize = `${fontSize}px`
      body.style.lineHeight = lineHeight
      body.style.letterSpacing = `${letterSpacing}em`
    }
    
    console.log('Accessibility updated:', {
      fontSize: `${fontSize}px`,
      lineHeight: lineHeight,
      letterSpacing: `${letterSpacing}em`,
      theme: settings.theme,
      fontType: settings.fontType,
      isAdmin
    })
    
  }, [settings, isLoaded, pathname])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)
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