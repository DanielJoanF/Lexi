// src/components/reader/TTSControls.jsx
'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { Play, Pause, Square } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'
import { fetchTtsAudio } from '@/services/api'

export default function TTSControls({ text, onWordBoundary }) {
  const { settings } = useAccessibility()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isSpeechSupported, setIsSpeechSupported] = useState(true)
  const [error, setError] = useState(null)

  const utteranceRef = useRef(null)
  const audioRef = useRef(null)
  const audioUrlRef = useRef(null)
  const isCloudTtsRef = useRef(false)
  const charOffsetRef = useRef(0)
  const isPlayingRef = useRef(false)
  const currentRequestRef = useRef(null)

  // Cek dukungan browser untuk fallback
  useEffect(() => {
    if (!window.speechSynthesis) {
      setIsSpeechSupported(false);
    }
  }, [])

  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  const cancelSilently = useCallback(() => {
    currentRequestRef.current = null
    // 1. Stop SpeechSynthesis
    if (utteranceRef.current) {
      utteranceRef.current.onboundary = null
      utteranceRef.current.onend = null
      utteranceRef.current.onerror = null
      utteranceRef.current = null
    }
    window.speechSynthesis?.cancel()

    // 2. Stop HTML5 Audio
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current = null
    }

    // 3. Revoke Blob URL
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current)
      audioUrlRef.current = null
    }

    isCloudTtsRef.current = false
  }, [])

  const fallbackToLocal = useCallback((offset) => {
    if (!text || !window.speechSynthesis) {
      setError('Browser tidak mendukung Text-to-Speech.')
      setIsPlaying(false)
      setIsPaused(false)
      return
    }

    const slicedText = text.slice(offset)
    if (!slicedText.trim()) return

    console.log('[TTS] Falling back to Web Speech API from offset:', offset)

    const utterance = new SpeechSynthesisUtterance(slicedText)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed || 0.9

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const globalOffset = offset + event.charIndex
        charOffsetRef.current = globalOffset

        // Find current word
        const remainingText = text.slice(globalOffset)
        const wordMatch = remainingText.match(/^[\w\d]+/)
        if (wordMatch && onWordBoundary) {
          onWordBoundary(wordMatch[0])
        }
      }
    }

    utterance.onstart = () => {
      setIsPlaying(true)
      setIsPaused(false)
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setIsPaused(false)
      charOffsetRef.current = 0
      if (onWordBoundary) onWordBoundary(null)
    }

    utterance.onerror = (e) => {
      console.error('Web Speech API error:', e)
      setError(`Local TTS Error: ${e.error || 'Unknown error'}`)
      setIsPlaying(false)
      setIsPaused(false)
      charOffsetRef.current = 0
      if (onWordBoundary) onWordBoundary(null)
    }

    utteranceRef.current = utterance
    isCloudTtsRef.current = false
    window.speechSynthesis.speak(utterance)
  }, [text, settings.ttsSpeed, onWordBoundary])

  const playFrom = useCallback(async (offset) => {
    if (!text) return

    const slicedText = text.slice(offset)
    if (!slicedText.trim()) return

    console.log('[TTS] Attempting ElevenLabs TTS from offset:', offset)
    setError(null)

    const requestId = Math.random().toString(36).substring(7)
    currentRequestRef.current = requestId

    // SINKRON: Buat audio element dan pancing izin play dari browser (user gesture) menggunakan audio hening singkat
    const audio = new Audio()
    audio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
    audioRef.current = audio
    isCloudTtsRef.current = true

    try {
      await audio.play()
    } catch (e) {
      console.warn('[TTS] Gagal inisialisasi audio hening:', e.message)
    }

    try {
      // Fetch audio from backend (ElevenLabs TTS)
      const blobUrl = await fetchTtsAudio(slicedText)

      if (currentRequestRef.current !== requestId) {
        URL.revokeObjectURL(blobUrl)
        return
      }

      // Pasang audio asli dari blob URL
      audio.src = blobUrl
      audio.defaultPlaybackRate = settings.ttsSpeed || 0.9
      audio.playbackRate = settings.ttsSpeed || 0.9
      let hasStartedPlaying = false
      
      audio.onplay = () => {
        hasStartedPlaying = true
        setIsPlaying(true)
        setIsPaused(false)
      }

      audio.onended = () => {
        if (currentRequestRef.current === requestId) {
          setIsPlaying(false)
          setIsPaused(false)
          charOffsetRef.current = 0
          if (onWordBoundary) onWordBoundary(null)
          cancelSilently()
        }
      }

      audio.onerror = (e) => {
        if (currentRequestRef.current !== requestId) return

        if (!hasStartedPlaying) {
          console.warn('[TTS] ElevenLabs playback error, switching to local:', e)
          cancelSilently()
          fallbackToLocal(offset)
        } else {
          console.warn('[TTS] Eror minor setelah audio mulai diputar, diabaikan.')
        }
      }

      audioUrlRef.current = blobUrl

      // Word boundary is not supported for cloud audio stream, clear highlight
      if (onWordBoundary) onWordBoundary(null)

      await audio.play()
    } catch (err) {
      if (currentRequestRef.current !== requestId) return

      if (err.name !== 'AbortError') {
        console.warn('[TTS] ElevenLabs synthesis failed, switching to local:', err.message)
        cancelSilently()
        fallbackToLocal(offset)
      } else {
        console.log('[TTS] Playback dibatalkan oleh pengguna.')
      }
    }
  }, [text, cancelSilently, fallbackToLocal, onWordBoundary, settings.ttsSpeed])

  const stopSpeech = useCallback(() => {
    cancelSilently()
    setIsPlaying(false)
    setIsPaused(false)
    charOffsetRef.current = 0
    if (onWordBoundary) onWordBoundary(null)
    setError(null)
  }, [cancelSilently, onWordBoundary])

  const pauseSpeech = useCallback(() => {
    if (isCloudTtsRef.current && audioRef.current && isPlaying) {
      audioRef.current.pause()
      setIsPaused(true)
      setIsPlaying(false)
    } else if (!isCloudTtsRef.current && window.speechSynthesis && isPlaying) {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setIsPlaying(false)
    }
  }, [isPlaying])

  const resumeSpeech = useCallback(() => {
    if (isCloudTtsRef.current && audioRef.current && isPaused) {
      audioRef.current.play().catch(err => {
        console.error('Failed to resume audio:', err)
        setError('Gagal melanjutkan putar audio.')
      })
      setIsPaused(false)
      setIsPlaying(true)
    } else if (!isCloudTtsRef.current && window.speechSynthesis && isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      setIsPlaying(true)
    }
  }, [isPaused])

  const startSpeech = useCallback(() => {
    if (!text) {
      setError('Teks kosong atau tidak ada.')
      return
    }
    
    cancelSilently()
    charOffsetRef.current = 0
    
    // Small timeout to allow cancel processing
    setTimeout(() => {
      playFrom(0)
    }, 50)
    
    setError(null)
  }, [text, cancelSilently, playFrom])

  // Handle dynamic speed changes for cloud TTS (ElevenLabs)
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = settings.ttsSpeed || 0.9
    }
  }, [settings.ttsSpeed])

  // Handle speed changes during playback
  useEffect(() => {
    if (isPlayingRef.current && text) {
      // Note: speed changes are handled by native speech only
      if (!isCloudTtsRef.current) {
        const offset = charOffsetRef.current
        cancelSilently()
        playFrom(offset)
      }
    }
  }, [settings.ttsSpeed, text, cancelSilently, playFrom])

  // Clean up on unmount
  useEffect(() => {
    return () => { 
      cancelSilently()
    }
  }, [cancelSilently])

  if (!isSpeechSupported && !isCloudTtsRef.current) {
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
          className="w-11 h-11 rounded-full bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] flex items-center justify-center transition"
          aria-label="Lanjutkan mendengarkan"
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

      {error && (
        <div className="ml-2 px-3 text-xs text-red-500 max-w-[200px] truncate" title={error}>
          {error}
        </div>
      )}
    </div>
  )
}
