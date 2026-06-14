// src/context/AccessibilityContext.jsx - Perbaikan agar semua teks berubah
'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const AccessibilityContext = createContext()

const DEFAULT_SETTINGS = {
  theme: 'light',
  fontType: 'standard', // 'standard' or 'dyslexic'
  fontSizePercent: 100,
  lineHeight: 1.5,
  letterSpacing: 0,
  ttsSpeed: 1.0,
  reduceMotion: false,
}

function getFontSize(fontSizePercent) {
  // Base 16px, scale up to 200% (32px)
  return Math.round(16 * (fontSizePercent / 100))
}

function getLetterSpacing(letterSpacingPercent) {
  // Convert percentage (0-20%) to em (0-0.2em)
  return letterSpacingPercent / 100
}

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load saved settings
  useEffect(() => {
    const saved = localStorage.getItem('lexi_accessibility')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      } catch (e) {
        console.error('Failed to load settings:', e)
      }
    }
    setIsLoaded(true)
  }, [])

  // Apply settings to DOM
  useEffect(() => {
    if (!isLoaded) return
    
    localStorage.setItem('lexi_accessibility', JSON.stringify(settings))
    
    const root = document.documentElement
    const body = document.body
    
    // 1. Apply Theme
    root.classList.remove('dark', 'high-contrast')
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    } else if (settings.theme === 'high-contrast') {
      root.classList.add('high-contrast')
    }
    
    // 2. Apply Font Type (Dyslexic)
    if (settings.fontType === 'dyslexic') {
      root.classList.add('font-dyslexic')
    } else {
      root.classList.remove('font-dyslexic')
    }
    
    // 3. Apply Reduce Motion
    if (settings.reduceMotion) {
      root.classList.add('reduce-motion')
    } else {
      root.classList.remove('reduce-motion')
    }
    
    // 4. Apply Font Size, Line Height, Letter Spacing ke seluruh halaman
    const fontSize = getFontSize(settings.fontSizePercent)
    const letterSpacing = getLetterSpacing(settings.letterSpacing)
    
    // Set CSS variables untuk seluruh halaman
    root.style.setProperty('--accessibility-font-size', `${fontSize}px`)
    root.style.setProperty('--accessibility-line-height', settings.lineHeight)
    root.style.setProperty('--accessibility-letter-spacing', `${letterSpacing}em`)
    
    // Langsung apply ke body untuk memastikan semua elemen terpengaruh
    body.style.fontSize = `${fontSize}px`
    body.style.lineHeight = settings.lineHeight
    body.style.letterSpacing = `${letterSpacing}em`
    
    console.log('Accessibility settings applied:', {
      fontSize: `${fontSize}px`,
      lineHeight: settings.lineHeight,
      letterSpacing: `${letterSpacing}em`,
      fontType: settings.fontType,
      theme: settings.theme
    })
    
  }, [settings, isLoaded])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)
  }

  return (
    <AccessibilityContext.Provider 
      value={{ 
        settings, 
        updateSettings, 
        resetSettings,
        getFontSize: () => getFontSize(settings.fontSizePercent)
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  )
}

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext)
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider')
  }
  return context
}