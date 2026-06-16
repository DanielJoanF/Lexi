// src/hooks/useTTS.js
'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useAccessibility } from '@/context/AccessibilityContext'
import { fetchTtsAudio } from '@/services/api'

export function useTTS() {
  const { settings } = useAccessibility()
  const ttsSpeed = settings?.ttsSpeed || 0.9
  
  const [activeSection, setActiveSection] = useState(null)
  const [isPaused, setIsPaused] = useState(false)
  
  const utteranceRef = useRef(null)
  const audioRef = useRef(null)
  const audioUrlRef = useRef(null)
  const isCloudTtsRef = useRef(false)
  const currentRequestRef = useRef(null)

  const stop = useCallback(() => {
    // Batalkan request yang sedang berjalan
    currentRequestRef.current = null

    // 1. Hentikan suara browser lokal
    if (utteranceRef.current) {
      utteranceRef.current.onend = null
      utteranceRef.current.onerror = null
      utteranceRef.current = null
    }
    window.speechSynthesis?.cancel()

    // 2. Hentikan HTML5 Audio
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current = null
    }

    // 3. Cabut URL Blob
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current)
      audioUrlRef.current = null
    }

    isCloudTtsRef.current = false
    setActiveSection(null)
    setIsPaused(false)
  }, [])

  const fallbackToLocal = useCallback((cleanedText, sectionId) => {
    if (!window.speechSynthesis) {
      stop()
      return
    }
    console.log('[TTS] Memutar suara lokal browser untuk bagian:', sectionId)
    
    const utt = new SpeechSynthesisUtterance(cleanedText)
    utt.lang = 'id-ID'
    utt.rate = ttsSpeed
    utt.pitch = 1.0
    utt.volume = 1.0
    
    utt.onend = () => {
      stop()
    }
    utt.onerror = () => {
      stop()
    }

    utteranceRef.current = utt
    isCloudTtsRef.current = false
    window.speechSynthesis.speak(utt)
  }, [stop, ttsSpeed])

  const speak = useCallback(async (text, sectionId) => {
    if (!text) return
    
    // Jika sedang diputar di bagian yang sama -> hentikan
    if (activeSection === sectionId && !isPaused) {
      stop()
      return
    }
    
    // Jika di-jeda di bagian yang sama -> lanjutkan
    if (activeSection === sectionId && isPaused) {
      if (isCloudTtsRef.current && audioRef.current) {
        audioRef.current.play().catch(() => {
          stop()
        })
      } else {
        window.speechSynthesis?.resume()
      }
      setIsPaused(false)
      return
    }

    // Hentikan suara lain terlebih dahulu
    stop()
    
    const cleanText = text
      .replace(/[•*_#]/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    if (!cleanText) return

    // Buat request ID unik untuk pemutaran ini guna menghindari race condition
    const requestId = Math.random().toString(36).substring(7)
    currentRequestRef.current = requestId

    setActiveSection(sectionId)
    setIsPaused(false)

    // SINKRON: Buat audio element dan pancing izin play dari browser (user gesture) menggunakan audio hening singkat
    const audio = new Audio()
    audio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
    audioRef.current = audio
    isCloudTtsRef.current = true

    // Pancing play hening. Ini meregistrasi elemen audio ke gesture pengguna agar tidak terblokir autoplay policy setelah await.
    try {
      await audio.play()
    } catch (e) {
      console.warn('[TTS] Gagal inisialisasi audio hening:', e.message)
    }

    try {
      console.log('[TTS] Mencoba ElevenLabs untuk bagian:', sectionId)
      const blobUrl = await fetchTtsAudio(cleanText)

      // Jika request ini sudah dilewati oleh request baru, batalkan
      if (currentRequestRef.current !== requestId) {
        URL.revokeObjectURL(blobUrl)
        return
      }

      // Pasang audio asli dari blob URL
      audio.src = blobUrl
      audio.defaultPlaybackRate = ttsSpeed
      audio.playbackRate = ttsSpeed
      let hasStartedPlaying = false

      audio.onplaying = () => {
        hasStartedPlaying = true
      }
      
      audio.onended = () => {
        if (currentRequestRef.current === requestId) {
          stop()
        }
      }
      
      audio.onerror = (e) => {
        if (currentRequestRef.current !== requestId) return
        
        // Hanya fallback jika audio belum sempat diputar (masalah koneksi/key/kuota awal)
        if (!hasStartedPlaying) {
          console.warn('[TTS] Audio ElevenLabs gagal dimainkan, beralih ke suara lokal:', e)
          stop()
          fallbackToLocal(cleanText, sectionId)
        } else {
          console.warn('[TTS] Eror minor setelah audio mulai diputar, diabaikan.')
        }
      }

      audioUrlRef.current = blobUrl
      await audio.play()
    } catch (err) {
      // Jika request ini sudah digantikan oleh request baru, abaikan error-nya
      if (currentRequestRef.current !== requestId) return

      // Jangan fallback ke local jika dihentikan/dijeda secara sengaja (AbortError)
      if (err.name !== 'AbortError') {
        console.warn('[TTS] Gagal mengambil/memutar audio ElevenLabs, beralih ke suara lokal:', err.message)
        fallbackToLocal(cleanText, sectionId)
      } else {
        console.log('[TTS] Pemutaran dibatalkan secara sengaja oleh pengguna.')
      }
    }
  }, [activeSection, isPaused, stop, fallbackToLocal, ttsSpeed])

  const pause = useCallback((sectionId) => {
    if (activeSection !== sectionId) return
    
    if (isCloudTtsRef.current && audioRef.current) {
      audioRef.current.pause()
    } else {
      window.speechSynthesis?.pause()
    }
    setIsPaused(true)
  }, [activeSection])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = ttsSpeed
    }
  }, [ttsSpeed])

  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop])

  return { activeSection, isPaused, speak, pause, stop }
}
