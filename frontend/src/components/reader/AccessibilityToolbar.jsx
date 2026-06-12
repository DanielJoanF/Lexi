// src/components/reader/AccessibilityToolbar.jsx
'use client'

import { useAccessibility } from '@/context/AccessibilityContext'
import { 
  Type, 
  Volume2, 
  Contrast, 
  Eye, 
  Minus, 
  Plus,
  Moon,
  Sun,
  Activity
} from 'lucide-react'

export default function AccessibilityToolbar() {
  const { settings, updateSettings } = useAccessibility()

  const handleFontSizeChange = (delta) => {
    const newSize = Math.min(32, Math.max(16, settings.fontSize + delta))
    updateSettings({ fontSize: newSize })
  }

  const toggleHighContrast = () => {
    const newTheme = settings.theme === 'high-contrast' ? 'light' : 'high-contrast'
    updateSettings({ theme: newTheme })
  }

  const toggleDarkMode = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark'
    updateSettings({ theme: newTheme })
  }

  const toggleFontType = () => {
    updateSettings({ 
      fontType: settings.fontType === 'standard' ? 'dyslexic' : 'standard' 
    })
  }

  const toggleReduceMotion = () => {
    updateSettings({
      reduceMotion: !settings.reduceMotion
    })
  }

  return (
    <div className="sticky top-[65px] z-30 bg-bg border-b border-secondary/20 shadow-soft transition-colors">
      <div className="max-w-prose mx-auto px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Font Type Toggle */}
          <button
            onClick={toggleFontType}
            className={`px-3 py-2 rounded-md flex items-center gap-2 transition min-h-touch ${
              settings.fontType === 'dyslexic'
                ? 'bg-primary text-white'
                : 'bg-primary/10 text-primary hover:bg-primary/20'
            }`}
            aria-label="Toggle jenis font disleksia"
            aria-pressed={settings.fontType === 'dyslexic'}
          >
            {settings.fontType === 'dyslexic' ? <Eye className="w-4 h-4" /> : <Type className="w-4 h-4" />}
            <span className="text-sm font-medium">
              {settings.fontType === 'dyslexic' ? 'OpenDyslexic' : 'Standar'}
            </span>
          </button>

          {/* Font Size Controls */}
          <div className="flex items-center gap-2 bg-secondary/10 rounded-md p-1">
            <button
              onClick={() => handleFontSizeChange(-2)}
              className="p-2 text-text hover:bg-secondary/20 rounded-md transition min-h-touch min-w-touch flex items-center justify-center"
              aria-label="Perkecil ukuran teks"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-text min-w-[3ch] text-center" aria-live="polite">
              {settings.fontSize}
            </span>
            <button
              onClick={() => handleFontSizeChange(2)}
              className="p-2 text-text hover:bg-secondary/20 rounded-md transition min-h-touch min-w-touch flex items-center justify-center"
              aria-label="Perbesar ukuran teks"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Theme Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-md transition min-h-touch min-w-touch flex items-center justify-center ${
                settings.theme === 'dark'
                  ? 'bg-primary text-white'
                  : 'bg-secondary/10 text-text hover:bg-secondary/20'
              }`}
              aria-label="Toggle mode gelap"
              aria-pressed={settings.theme === 'dark'}
            >
              <Moon className="w-4 h-4" />
            </button>
            <button
              onClick={toggleHighContrast}
              className={`p-2 rounded-md transition min-h-touch min-w-touch flex items-center justify-center ${
                settings.theme === 'high-contrast'
                  ? 'bg-black text-[#00FFFF] border border-[#00FFFF]'
                  : 'bg-secondary/10 text-text hover:bg-secondary/20'
              }`}
              aria-label="Toggle kontras tinggi"
              aria-pressed={settings.theme === 'high-contrast'}
            >
              <Contrast className="w-4 h-4" />
            </button>
          </div>

          {/* Reduce Motion */}
          <button
            onClick={toggleReduceMotion}
            className={`px-3 py-2 rounded-md flex items-center gap-2 transition min-h-touch ${
              settings.reduceMotion
                ? 'bg-primary text-white'
                : 'bg-primary/10 text-primary hover:bg-primary/20'
            }`}
            aria-label="Toggle kurangi animasi"
            aria-pressed={settings.reduceMotion}
          >
            <Activity className="w-4 h-4" />
            <span className="text-sm font-medium hidden sm:inline">Kurangi Animasi</span>
          </button>

          {/* Speed Controls */}
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-text/70" aria-hidden="true" />
            <select
              value={settings.ttsSpeed}
              onChange={(e) => updateSettings({ ttsSpeed: parseFloat(e.target.value) })}
              className="bg-transparent border border-secondary/30 rounded-md text-text text-sm p-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-touch"
              aria-label="Kecepatan baca"
            >
              <option value="0.5">0.5x</option>
              <option value="0.8">0.8x</option>
              <option value="1.0">1.0x</option>
              <option value="1.2">1.2x</option>
              <option value="1.5">1.5x</option>
            </select>
          </div>

        </div>
      </div>
    </div>
  )
}