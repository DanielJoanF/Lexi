// src/components/reader/TTSControls.jsx - VERSI DENGAN DEBUG
'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { Play, Pause, Square, Volume2 } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function TTSControls({ text, onWordBoundary }) {
  const { settings } = useAccessibility()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const utteranceRef = useRef(null)
  const charOffsetRef = useRef(0)
  const isPlayingRef = useRef(false)
  const [isSpeechSupported, setIsSpeechSupported] = useState(true)
  const [error, setError] = useState(null)

  // Cek dukungan browser
  useEffect(() => {
    if (!window.speechSynthesis) {
      setIsSpeechSupported(false)
      setError('Browser tidak mendukung Text-to-Speech')
    } else {
      // Coba load voices
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices()
        console.log('Voices available:', voices.length)
      }
      loadVoices()
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [])

  useEffect(() => { isPlayingRef.current = isPlaying }, [isPlaying])

  const cancelSilently = useCallback(() => {
    if (utteranceRef.current) {
      utteranceRef.current.onboundary = null
      utteranceRef.current.onend = null
      utteranceRef.current.onerror = null
      utteranceRef.current = null
    }
    window.speechSynthesis?.cancel()
  }, [])

  const playFrom = useCallback((offset) => {
    if (!text || !window.speechSynthesis) {
      console.error('No text or speech synthesis not available')
      return
    }
    
    const slicedText = text.slice(offset)
    if (!slicedText.trim()) return

    console.log('Playing from offset:', offset, 'Text length:', slicedText.length)

    const utterance = new SpeechSynthesisUtterance(slicedText)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed || 1.0
    utterance.pitch = 1.0
    utterance.volume = 1.0

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        charOffsetRef.current = offset + event.charIndex
        if (onWordBoundary) {
          const slice = text.slice(charOffsetRef.current)
          const match = slice.match(/^[\w''-]+/)
          if (match) onWordBoundary(match[0])
        }
      }
    }

    utterance.onstart = () => {
      console.log('TTS started')
      setIsPlaying(true)
      setIsPaused(false)
    }

    utterance.onend = () => {
      console.log('TTS ended')
      setIsPlaying(false)
      setIsPaused(false)
      charOffsetRef.current = 0
      if (onWordBoundary) onWordBoundary(null)
    }

    utterance.onerror = (e) => {
      console.error('TTS error:', e)
      setError(`Error: ${e.error || 'Unknown error'}`)
      setIsPlaying(false)
      setIsPaused(false)
      charOffsetRef.current = 0
    }

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [text, settings.ttsSpeed, onWordBoundary])

  const stopSpeech = useCallback(() => {
    cancelSilently()
    setIsPlaying(false)
    setIsPaused(false)
    charOffsetRef.current = 0
    if (onWordBoundary) onWordBoundary(null)
    setError(null)
  }, [cancelSilently, onWordBoundary])

  const pauseSpeech = useCallback(() => {
    if (window.speechSynthesis && isPlaying) {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setIsPlaying(false)
      console.log('TTS paused')
    }
  }, [isPlaying])

  const resumeSpeech = useCallback(() => {
    if (window.speechSynthesis && isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      setIsPlaying(true)
      console.log('TTS resumed')
    }
  }, [isPaused])

  const startSpeech = useCallback(() => {
    if (!text || !window.speechSynthesis) {
      console.error('Cannot start: no text or speech synthesis')
      setError('Teks kosong atau browser tidak mendukung')
      return
    }
    
    // Pastikan tidak ada suara yang sedang berjalan
    cancelSilently()
    charOffsetRef.current = 0
    
    // Small delay to ensure cancel is processed
    setTimeout(() => {
      playFrom(0)
    }, 50)
    
    setError(null)
  }, [text, cancelSilently, playFrom])

  // Handle kecepatan berubah
  useEffect(() => {
    if (isPlayingRef.current && text) {
      const offset = charOffsetRef.current
      cancelSilently()
      setTimeout(() => {
        playFrom(offset)
      }, 50)
    }
  }, [settings.ttsSpeed, text, cancelSilently, playFrom])

  // Bersihkan saat unmount
  useEffect(() => {
    return () => { 
      cancelSilently()
    }
  }, [cancelSilently])

  // Debug: log when text changes
  useEffect(() => {
    if (text) {
      console.log('Text loaded, length:', text.length)
    }
  }, [text])

  if (!isSpeechSupported) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[var(--bg-card)] rounded-lg shadow-lg border border-[var(--border)] p-3">
        <p className="text-sm text-[var(--text-secondary)]">Browser tidak mendukung text-to-speech</p>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[var(--bg-card)] rounded-full shadow-lg border border-[var(--border)] p-1.5 flex items-center gap-1">
      {!isPaused ? (
        <button
          onClick={startSpeech}
          disabled={isPlaying}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
            isPlaying
              ? 'bg-gray-100 text-gray-400 cursor-default'
              : 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]'
          }`}
          aria-label="Dengarkan teks"
        >
          <Play className="w-5 h-5" />
        </button>
      ) : (
        <button
          onClick={resumeSpeech}
          className="w-11 h-11 rounded-full bg-[var(--primary)] text-white flex items-center justify-center hover:bg-[var(--primary-dark)] transition"
        >
          <Play className="w-5 h-5" />
        </button>
      )}

      <button
        onClick={pauseSpeech}
        disabled={!isPlaying}
        className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
          !isPlaying
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
        }`}
      >
        <Pause className="w-5 h-5" />
      </button>

      <button
        onClick={stopSpeech}
        disabled={!isPlaying && !isPaused}
        className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
          !isPlaying && !isPaused
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-red-100 text-red-600 hover:bg-red-200'
        }`}
      >
        <Square className="w-5 h-5" />
      </button>

      {(isPlaying || isPaused) && (
        <div className="ml-2 px-3 flex items-center gap-2">
          <Volume2 className={`w-4 h-4 text-[var(--primary)] ${isPlaying ? 'animate-pulse' : ''}`} />
          <span className="text-sm text-[var(--text-secondary)]">
            {isPaused ? 'Dijeda' : 'Membacakan...'}
          </span>
        </div>
      )}

      {error && (
        <div className="ml-2 px-3 text-xs text-red-500">
          {error}
        </div>
      )}
    </div>
  )
}