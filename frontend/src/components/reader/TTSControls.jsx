// src/components/reader/TTSControls.jsx
'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { Play, Pause, Square, Volume2 } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function TTSControls({ text, onWordBoundary }) {
  const { settings } = useAccessibility()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const utteranceRef = useRef(null)
  const [isSpeechSupported, setIsSpeechSupported] = useState(true)

  useEffect(() => {
    if (!window.speechSynthesis) {
      setIsSpeechSupported(false)
    }
  }, [])

  const stopSpeech = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      setIsPaused(false)
      if (onWordBoundary) onWordBoundary(null)
    }
  }, [onWordBoundary])

  const pauseSpeech = useCallback(() => {
    if (window.speechSynthesis && isPlaying) {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setIsPlaying(false)
    }
  }, [isPlaying])

  const resumeSpeech = useCallback(() => {
    if (window.speechSynthesis && isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      setIsPlaying(true)
    }
  }, [isPaused])

  const startSpeech = useCallback(() => {
    if (!text || !window.speechSynthesis) return

    stopSpeech()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed
    utterance.pitch = 1.0

    utterance.onboundary = (event) => {
      if (event.name === 'word' && onWordBoundary) {
        // Ekstrak kata yang sedang dibaca dari charIndex
        const slice = text.slice(event.charIndex)
        const match = slice.match(/^[\w''-]+/)
        if (match) onWordBoundary(match[0])
      }
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setIsPaused(false)
      if (onWordBoundary) onWordBoundary(null)
    }

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted') console.error('TTS error:', e.error)
      setIsPlaying(false)
      setIsPaused(false)
    }

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
    setIsPlaying(true)
    setIsPaused(false)
  }, [text, settings.ttsSpeed, stopSpeech, onWordBoundary])

  useEffect(() => {
    return () => { stopSpeech() }
  }, [stopSpeech])

  if (!isSpeechSupported) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[var(--color-bg)] rounded-lg shadow-lg border border-[var(--color-secondary)]/20 p-3">
        <p className="text-sm text-[var(--color-text)]/70">Browser tidak mendukung text-to-speech</p>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[var(--color-bg)] rounded-xl shadow-lg border border-[var(--color-secondary)]/20 p-2 flex items-center gap-2">
      {/* Play */}
      {!isPaused ? (
        <button
          onClick={startSpeech}
          disabled={isPlaying}
          className={`p-3 rounded-lg transition min-h-[44px] min-w-[44px] flex items-center justify-center ${
            isPlaying
              ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] cursor-default'
              : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90'
          }`}
          aria-label="Mulai membacakan"
        >
          <Play className="w-5 h-5" />
        </button>
      ) : (
        /* Resume */
        <button
          onClick={resumeSpeech}
          className="p-3 rounded-lg bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Lanjutkan membacakan"
        >
          <Play className="w-5 h-5" />
        </button>
      )}

      {/* Pause */}
      <button
        onClick={pauseSpeech}
        disabled={!isPlaying}
        className={`p-3 rounded-lg transition min-h-[44px] min-w-[44px] flex items-center justify-center ${
          !isPlaying
            ? 'bg-[var(--color-secondary)]/10 text-[var(--color-secondary)] cursor-not-allowed opacity-50'
            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
        }`}
        aria-label="Jeda membacakan"
      >
        <Pause className="w-5 h-5" />
      </button>

      {/* Stop */}
      <button
        onClick={stopSpeech}
        disabled={!isPlaying && !isPaused}
        className={`p-3 rounded-lg transition min-h-[44px] min-w-[44px] flex items-center justify-center ${
          !isPlaying && !isPaused
            ? 'bg-[var(--color-secondary)]/10 text-[var(--color-secondary)] cursor-not-allowed opacity-50'
            : 'bg-red-100 text-red-600 hover:bg-red-200'
        }`}
        aria-label="Berhenti membacakan"
      >
        <Square className="w-5 h-5" />
      </button>

      {/* Status */}
      {(isPlaying || isPaused) && (
        <div className="flex items-center gap-2 ml-1 pr-1">
          <Volume2 className={`w-4 h-4 text-[var(--color-primary)] ${isPlaying ? 'animate-pulse' : 'opacity-40'}`} />
          <span className="text-sm text-[var(--color-text)]/70">
            {isPaused ? 'Dijeda' : 'Membacakan...'}
          </span>
        </div>
      )}
    </div>
  )
}