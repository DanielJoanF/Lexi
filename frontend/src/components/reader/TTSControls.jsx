// src/components/reader/TTSControls.jsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { Play, Pause, Square, Volume2 } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function TTSControls({ text, onWordBoundary }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const { settings } = useAccessibility()
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  const utteranceRef = useRef(null)

  useEffect(() => {
    return () => {
      if (synth) {
        synth.cancel()
      }
    }
  }, [])

  const startSpeech = () => {
    if (!synth) return

    // Resume if paused
    if (isPaused) {
      synth.resume()
      setIsPlaying(true)
      setIsPaused(false)
      return
    }

    // Cancel existing
    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed

    // Update current word mapping
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const charIndex = event.charIndex
        const substr = text.substring(charIndex)
        const wordMatch = substr.match(/^\w+/)
        if (wordMatch) {
          onWordBoundary(wordMatch[0])
        }
      }
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setIsPaused(false)
      onWordBoundary(null)
    }

    utteranceRef.current = utterance
    synth.speak(utterance)
    setIsPlaying(true)
    setIsPaused(false)
  }

  const pauseSpeech = () => {
    if (!synth || !isPlaying) return
    synth.pause()
    setIsPlaying(false)
    setIsPaused(true)
  }

  const stopSpeech = () => {
    if (!synth) return
    synth.cancel()
    setIsPlaying(false)
    setIsPaused(false)
    onWordBoundary(null)
  }

  // Effect to update rate if changed while playing
  useEffect(() => {
    if (isPlaying && utteranceRef.current) {
      // Basic Web Speech API rate change handling
    }
  }, [settings.ttsSpeed])

  return (
    <div className="fixed bottom-6 right-6 flex items-center gap-3 bg-bg border border-secondary/20 shadow-medium p-3 rounded-xl z-30 transition-colors">
      {!isPlaying ? (
        <button
          onClick={startSpeech}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition min-h-touch min-w-touch"
          aria-label={isPaused ? "Lanjutkan membacakan" : "Mulai membacakan"}
        >
          <Play className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium hidden sm:inline">{isPaused ? "Lanjutkan" : "Dengarkan"}</span>
        </button>
      ) : (
        <button
          onClick={pauseSpeech}
          className="flex items-center gap-2 px-4 py-2 bg-warning text-white rounded-md hover:bg-warning/90 transition min-h-touch min-w-touch"
          aria-label="Jeda membacakan"
        >
          <Pause className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium hidden sm:inline">Jeda</span>
        </button>
      )}
      
      <button
        onClick={stopSpeech}
        disabled={!isPlaying && !isPaused}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition min-h-touch min-w-touch ${
          !isPlaying && !isPaused
            ? 'bg-secondary/10 text-text/40 cursor-not-allowed' 
            : 'bg-error/10 text-error hover:bg-error/20'
        }`}
        aria-label="Berhenti membacakan"
      >
        <Square className="w-5 h-5" aria-hidden="true" />
        <span className="font-medium hidden sm:inline">Berhenti</span>
      </button>

      {(isPlaying || isPaused) && (
        <div className="flex items-center gap-2 ml-2 pl-4 border-l border-secondary/20">
          <Volume2 className={`w-5 h-5 ${isPlaying ? 'text-primary' : 'text-text/40'}`} aria-hidden="true" />
          <span className="text-sm font-medium text-text/70">
            {isPlaying ? 'Membaca...' : 'Jeda'}
          </span>
        </div>
      )}
    </div>
  )
}