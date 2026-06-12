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

  const fontOptions = [
    { value: 'standard', label: 'Standard', icon: Type },
    { value: 'dyslexic', label: 'Dyslexic', icon: Eye },
  ]

  const handleFontSizeChange = (delta) => {
    const newSize = Math.min(32, Math.max(16, settings.fontSize + delta))
    updateSettings({ fontSize: newSize })
  }

  const handleSpeedChange = (e) => {
    updateSettings({ ttsSpeed: parseFloat(e.target.value) })
  }

  const toggleHighContrast = () => {
    updateSettings({ highContrast: !settings.highContrast })
  }

  const toggleFontType = () => {
    updateSettings({ 
      fontType: settings.fontType === 'standard' ? 'dyslexic' : 'standard' 
    })
  }

  return (
    <div className={`fixed right-0 top-1/3 z-40 transition-transform duration-300 ${isExpanded ? 'translate-x-0' : 'translate-x-[calc(100%-48px)]'}`}>
      <div className="flex">
        {/* Toggle button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-12 h-12 bg-primary text-white rounded-l-xl flex items-center justify-center shadow-lg hover:bg-primary/90 transition"
        >
          <ChevronRight className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>

        {/* Toolbar content */}
        <div className="w-80 bg-white rounded-l-2xl shadow-lg border-l border-t border-b border-gray-100 p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-textDark">Aksesibilitas</h3>
            <button onClick={() => setIsExpanded(false)} className="p-1 text-textDark/50 hover:text-textDark">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Font Type Toggle */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-textDark/70">Jenis Huruf</label>
            <div className="flex gap-2">
              {fontOptions.map(option => (
                <button
                  key={option.value}
                  onClick={toggleFontType}
                  className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition ${
                    settings.fontType === option.value
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-textDark/70 hover:bg-gray-200'
                  }`}
                >
                  <option.icon className="w-4 h-4" />
                  <span className="text-sm">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Font Size Slider */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-textDark/70">Ukuran Teks</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleFontSizeChange(-2)}
                className="p-1 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="flex-1 text-center text-sm">{settings.fontSize}px</span>
              <button
                onClick={() => handleFontSizeChange(2)}
                className="p-1 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <input
              type="range"
              min="16"
              max="32"
              step="1"
              value={settings.fontSize}
              onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>

          {/* TTS Speed */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-textDark/70 flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              Kecepatan Suara
            </label>
            <div className="flex gap-2">
              {['0.8', '1.0', '1.2', '1.5'].map(speed => (
                <button
                  key={speed}
                  onClick={() => updateSettings({ ttsSpeed: parseFloat(speed) })}
                  className={`flex-1 py-1 rounded-lg text-sm transition ${
                    settings.ttsSpeed === parseFloat(speed)
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-textDark/70 hover:bg-gray-200'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* High Contrast Toggle */}
          <button
            onClick={toggleHighContrast}
            className={`w-full py-2 rounded-xl flex items-center justify-center gap-2 transition ${
              settings.highContrast
                ? 'bg-black text-white'
                : 'bg-gray-100 text-textDark/70 hover:bg-gray-200'
            }`}
          >
            <Contrast className="w-4 h-4" />
            {settings.highContrast ? 'Mode Kontras: Aktif' : 'Mode Kontras Tinggi'}
          </button>
        </div>
      </div>
    </div>
  )
}