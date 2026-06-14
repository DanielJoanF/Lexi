// src/context/AccessibilityContext.jsx
'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const AccessibilityContext = createContext()

const availableThemes = [
  { id: 'light', name: 'Terang', bg: '#FAF6EF', text: '#1A1A1A' },
  { id: 'dark', name: 'Gelap', bg: '#1E1E1E', text: '#F0EDE6' },
  { id: 'high-contrast', name: 'Kontras Tinggi', bg: '#000000', text: '#FFFFFF' },
]

const DEFAULT_SETTINGS = {
  theme: 'light',
  fontType: 'standard', // 'standard' or 'dyslexic'
  fontSizePercent: 100,
  lineHeight: 1.6,
  letterSpacing: 0.08,
  ttsSpeed: 1.0,
  reduceMotion: false,
}

function getFontSize(fontSizePercent) {
  // Base 18px, scale up to 200% (36px)
  return Math.round(18 * (fontSizePercent / 100))
}

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('sibaca_accessibility')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      } catch (e) {
        console.error('Failed to load accessibility settings:', e)
      }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    
    localStorage.setItem('sibaca_accessibility', JSON.stringify(settings))
    
    // Apply theme class to document
    const root = document.documentElement
    
    // Remove existing theme classes
    root.classList.remove('dark-mode', 'high-contrast')
    
    // Add new theme class
    if (settings.theme === 'dark') {
      root.classList.add('dark-mode')
    } else if (settings.theme === 'high-contrast') {
      root.classList.add('high-contrast')
    }
    
    // Apply font type
    if (settings.fontType === 'dyslexic') {
      root.classList.add('font-dyslexic')
    } else {
      root.classList.remove('font-dyslexic')
    }

    // Apply reduce motion
    if (settings.reduceMotion) {
      root.classList.add('reduce-motion')
    } else {
      root.classList.remove('reduce-motion')
    }
    
    // Apply inline styles for dynamic settings
    // Use CSS variables on root so they can be scoped to content containers only,
    // avoiding scaling the entire page layout (bug fix for fontSizePercent & lineHeight)
    const fontSize = getFontSize(settings.fontSizePercent)
    root.style.setProperty('--accessibility-font-size', `${fontSize}px`)
    root.style.setProperty('--accessibility-line-height', `${settings.lineHeight}`)
    root.style.setProperty('--accessibility-letter-spacing', `${settings.letterSpacing}em`)
    
  }, [settings, isLoaded])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  return (
    <AccessibilityContext.Provider 
      value={{ 
        settings, 
        updateSettings, 
        availableThemes,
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