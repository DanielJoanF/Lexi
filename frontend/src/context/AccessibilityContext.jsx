'use client'

import { createContext, useContext, useState, useEffect } from 'react'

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
    
    // Apply theme to HTML element
    root.classList.remove('dark', 'high-contrast')
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    } else if (settings.theme === 'high-contrast') {
      root.classList.add('high-contrast')
    }
    
    // Apply dyslexic font
    if (settings.fontType === 'dyslexic') {
      root.classList.add('font-dyslexic')
    } else {
      root.classList.remove('font-dyslexic')
    }
    
    // Apply font size and spacing
    const fontSize = Math.round(16 * (settings.fontSizePercent / 100))
    document.body.style.fontSize = `${fontSize}px`
    document.body.style.lineHeight = settings.lineHeight
    document.body.style.letterSpacing = `${settings.letterSpacing / 100}em`
    
    console.log('Theme applied:', settings.theme, '| Mode:', settings.fontType)
    
  }, [settings, isLoaded])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)
  }

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext)
  if (!context) throw new Error('useAccessibility must be used within AccessibilityProvider')
  return context
}