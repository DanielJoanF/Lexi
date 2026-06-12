// src/components/reader/TTSControls.jsx
'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { Play, Pause, Square, Volume2 } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function TTSControls({ text, onWordBoundary }) {
  const { settings } = useAccessibility()
  const [isPlaying, setIsPlaying] = useState(false)
  const utteranceRef = useRef(null)
  const [isSpeechSupported, setIsSpeechSupported] = useState(true)

  useEffect(() => {
    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
      setIsSpeechSupported(false)
    }
  }, [])

  const stopSpeech = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    }
  }, [])

  const startSpeech = useCallback(() => {
    if (!text || !window.speechSynthesis) return

    stopSpeech()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed
    utterance.pitch = 1.0
    
    utterance.onboundary = (event) => {
      if (event.name === 'word' && onWordBoundary) {
        const words = text.split(/\s+/)
        let charCount = 0
        let wordIndex = 0
        for (let i = 0; i < words.length; i++) {
          if (event.charIndex >= charCount && event.charIndex < charCount + words[i].length + 1) {
            wordIndex = i
            break
          }
          charCount += words[i].length + 1
        }
        onWordBoundary(words[wordIndex])
      }
    }
    
    utterance.onend = () => {
      setIsPlaying(false)
      if (onWordBoundary) onWordBoundary(null)
    }
    
    utterance.onerror = () => {
      setIsPlaying(false)
    }
    
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
    setIsPlaying(true)
  }, [text, settings.ttsSpeed, stopSpeech, onWordBoundary])

  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [stopSpeech])

  if (!isSpeechSupported) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[var(--color-bg)] rounded-lg shadow-lg border border-[var(--color-secondary)]/20 p-3">
        <p className="text-sm text-[var(--color-text)]/70">Browser tidak mendukung text-to-speech</p>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[var(--color-bg)] rounded-lg shadow-lg border border-[var(--color-secondary)]/20 p-2 flex gap-2">
      <button
        onClick={startSpeech}
        disabled={isPlaying}
        className={`p-3 rounded-md transition min-h-touch ${
          isPlaying 
            ? 'bg-green-100 text-green-600' 
            : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90'
        }`}
        aria-label="Mulai membacakan"
      >
        <Play className="w-5 h-5" />
      </button>
      
      <button
        onClick={stopSpeech}
        disabled={!isPlaying}
        className={`p-3 rounded-md transition min-h-touch ${
          !isPlaying 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'bg-red-100 text-red-600 hover:bg-red-200'
        }`}
        aria-label="Berhenti membacakan"
      >
        <Square className="w-5 h-5" />
      </button>

      {isPlaying && (
        <div className="flex items-center gap-2 ml-2">
          <Volume2 className="w-4 h-4 text-[var(--color-primary)] animate-pulse" />
          <span className="text-sm text-[var(--color-text)]/70">Membacakan...</span>
        </div>
      )}
    </div>
  )
}