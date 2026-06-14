// src/app/upload/page.jsx
'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import {
  Upload, CheckCircle2, MessageCircle, Send, Loader2,
  RotateCcw, BookOpen, ChevronDown, ChevronUp, Lightbulb,
  Volume2, Square,
} from 'lucide-react'
import axios from 'axios'
import UploadZone from '@/components/upload/UploadZone'
import CameraCapture from '@/components/upload/CameraCapture'
import FilePreview from '@/components/upload/FilePreview'
import ProgressBar from '@/components/common/ProgressBar'
import { useFileProcessor, SUPPORTED_TYPES } from '@/hooks/useFileProcessor'
import { useAccessibility } from '@/context/AccessibilityContext'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getProgressStatus(fileType, progress) {
  if (fileType === SUPPORTED_TYPES.IMAGE) {
    if (progress < 20) return 'Mendownload model bahasa...'
    if (progress < 40) return 'Menginisialisasi OCR...'
    if (progress < 70) return 'Mengekstrak teks dari gambar...'
    if (progress < 90) return 'AI sedang meringkas teks...'
    return 'Hampir selesai...'
  }
  if (fileType === SUPPORTED_TYPES.PDF) {
    if (progress < 30) return 'Memuat dokumen PDF...'
    if (progress < 70) return 'Mengekstrak teks per halaman...'
    if (progress < 90) return 'AI sedang meringkas teks...'
    return 'Hampir selesai...'
  }
  if (fileType === SUPPORTED_TYPES.DOCX) {
    if (progress < 20) return 'Memuat file Word...'
    if (progress < 60) return 'Membaca isi dokumen...'
    if (progress < 90) return 'AI sedang meringkas teks...'
    return 'Hampir selesai...'
  }
  return 'Memproses...'
}

function dataURLtoBlob(dataURL) {
  const [header, data] = dataURL.split(',')
  const mime = header.match(/:(.*?);/)[1]
  const binary = atob(data)
  const array = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i)
  return new Blob([array], { type: mime })
}

// ─── Sub-components ────────────────────────────────────────────────────────────

// ─── Hook TTS ─────────────────────────────────────────────────────────────────

/**
 * useTTS — Hook sederhana untuk Text-to-Speech menggunakan Web Speech API.
 * Mendukung banyak seksi — hanya satu seksi yang bisa berbicara di satu waktu.
 */
function useTTS() {
  const { settings } = useAccessibility()
  const [activeSectionId, setActiveSectionId] = useState(null)
  const activeTextRef = useRef(null)
  const activeSectionIdRef = useRef(null)
  const utteranceRef = useRef(null)
  const charOffsetRef = useRef(0)  // posisi karakter absolut terakhir yang terbaca

  // Batalkan utterance aktif TANPA memicu handler-nya
  const cancelSilently = useCallback(() => {
    if (utteranceRef.current) {
      utteranceRef.current.onboundary = null
      utteranceRef.current.onend = null
      utteranceRef.current.onerror = null
      utteranceRef.current = null
    }
    window.speechSynthesis?.cancel()
  }, [])

  /**
   * playUtterance — Mainkan teks mulai dari `startOffset`.
   * onboundary selalu meng-update charOffsetRef ke posisi absolut teks asli.
   */
  const playUtterance = useCallback((text, sectionId, speed, startOffset = 0) => {
    const slicedText = text.slice(startOffset)
    if (!slicedText.trim()) return

    const utterance = new SpeechSynthesisUtterance(slicedText)
    utterance.lang = 'id-ID'
    utterance.rate = speed ?? 1.0

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        // Simpan posisi absolut di teks asli
        charOffsetRef.current = startOffset + event.charIndex
      }
    }

    utterance.onend = () => {
      setActiveSectionId(null)
      activeSectionIdRef.current = null
      activeTextRef.current = null
      utteranceRef.current = null
      charOffsetRef.current = 0
    }
    utterance.onerror = (e) => {
      if (e.error === 'interrupted') return
      setActiveSectionId(null)
      activeSectionIdRef.current = null
      activeTextRef.current = null
      utteranceRef.current = null
      charOffsetRef.current = 0
    }
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [])

  const speak = useCallback((text, sectionId) => {
    if (!window.speechSynthesis) return
    if (activeSectionIdRef.current === sectionId) {
      cancelSilently()
      setActiveSectionId(null)
      activeSectionIdRef.current = null
      activeTextRef.current = null
      charOffsetRef.current = 0
      return
    }
    cancelSilently()
    charOffsetRef.current = 0  // mulai dari awal saat memulai seksi baru
    const speed = settings.ttsSpeed ?? 1.0
    playUtterance(text, sectionId, speed, 0)
    setActiveSectionId(sectionId)
    activeSectionIdRef.current = sectionId
    activeTextRef.current = text
  }, [settings.ttsSpeed, cancelSilently, playUtterance])

  const stop = useCallback(() => {
    cancelSilently()
    setActiveSectionId(null)
    activeSectionIdRef.current = null
    activeTextRef.current = null
    charOffsetRef.current = 0
  }, [cancelSilently])

  // Saat kecepatan berubah: lanjutkan dari posisi terakhir, bukan dari awal
  useEffect(() => {
    if (activeSectionIdRef.current && activeTextRef.current) {
      const text = activeTextRef.current
      const sectionId = activeSectionIdRef.current
      const offset = charOffsetRef.current  // posisi terakhir yang terbaca
      cancelSilently()
      playUtterance(text, sectionId, settings.ttsSpeed ?? 1.0, offset)
      // activeSectionId state TIDAK diubah — tombol tetap menampilkan "Berhenti"
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.ttsSpeed])

  // Bersihkan saat komponen unmount
  useEffect(() => { return () => { cancelSilently() } }, [cancelSilently])

  return { speak, stop, activeSectionId }
}

/**
 * TTSButton — Tombol putar/berhenti eye-catching untuk setiap seksi.
 */
function TTSButton({ text, sectionId, activeSectionId, onSpeak }) {
  const isActive = activeSectionId === sectionId
  return (
    <button
      onClick={() => onSpeak(text, sectionId)}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 font-semibold text-sm shadow-sm ${isActive
          ? 'bg-amber-500 text-white shadow-amber-400/40 shadow-md scale-105'
          : 'bg-gradient-to-r from-[var(--color-primary)] to-blue-500 text-white hover:shadow-[var(--color-primary)]/40 hover:shadow-md hover:scale-105'
        }`}
      aria-label={isActive ? 'Berhenti membaca' : 'Dengarkan'}
      title={isActive ? 'Berhenti membaca' : 'Dengarkan teks ini'}
    >
      {isActive ? (
        <>
          <Square className="w-3.5 h-3.5 fill-current" />
          <span>Berhenti</span>
          <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse" />
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5" />
          <span>Dengarkan</span>
        </>
      )}
    </button>
  )
}

/**
 * Fase 3: Tampilan hasil + chat terintegrasi
 */
function ResultsView({ fileName, simplifiedText, summary, difficultWords, onReset }) {
  const { settings } = useAccessibility()
  const { speak, activeSectionId } = useTTS()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Dokumen "${fileName}" sudah berhasil diproses! \n\nAku sudah membaca dan meringkas isinya. Apa yang ingin kamu tanyakan tentang materi ini?`,
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showFullText, setShowFullText] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg = { role: 'user', content: text }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    try {
      const history = updatedMessages.slice(1, -1)
      const response = await axios.post(`${API_URL}/api/chat`, {
        message: text,
        history,
        contextText: simplifiedText,
      })
      const reply = response.data?.data?.reply
      if (!reply) throw new Error('Respons kosong.')
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (error) {
      const errMsg =
        error.response?.data?.error?.message ||
        error.message ||
        'Maaf, terjadi kesalahan. Coba lagi ya. 🙏'
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${errMsg}` }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const fontSize = settings?.fontSizePercent
    ? Math.round(16 * (settings.fontSizePercent / 100))
    : 16

  return (
    <div className="min-h-screen">
      {/* Header strip */}
      <div className="bg-[var(--color-primary)]/5 border-b border-[var(--color-secondary)]/20 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
            <span className="text-sm font-medium text-[var(--color-text)]">
              <span className="opacity-60">Berhasil diproses:</span>{' '}
              <span className="text-[var(--color-primary)]">{fileName}</span>
            </span>
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-sm text-[var(--color-text)]/60 hover:text-[var(--color-text)] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Upload file baru
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Desktop: side-by-side | Mobile: stacked */}
        <div className="flex flex-col lg:flex-row gap-6">

          {/* ─── Panel Kiri: Ringkasan & Teks ─────────────────────────── */}
          <div className="lg:w-[55%] space-y-4">

            {/* Poin-poin kunci */}
            {summary.length > 0 && (
              <div className="bg-[var(--color-bg)] rounded-2xl border border-[var(--color-secondary)]/20 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--color-secondary)]/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-[var(--color-primary)]" />
                    <h2 className="font-semibold text-[var(--color-text)]">Poin-Poin Penting</h2>
                  </div>
                  <TTSButton
                    text={summary.map((p, i) => `Poin ${i + 1}. ${p}`).join('. ')}
                    sectionId="summary"
                    activeSectionId={activeSectionId}
                    onSpeak={speak}
                  />
                </div>
                <ul className="reader-content px-5 py-4 space-y-3">
                  {summary.map((point, idx) => (
                    <li key={idx} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)] text-white text-xs flex items-center justify-center font-bold mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-[var(--color-text)] text-sm leading-relaxed">{point}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Kata sulit */}
            {difficultWords.length > 0 && (
              <div className="bg-[var(--color-bg)] rounded-2xl border border-[var(--color-secondary)]/20 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--color-secondary)]/10 flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-[var(--color-text)] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--color-primary)]" />
                    Kosakata Sulit
                  </h2>
                  <TTSButton
                    text={difficultWords.map(({ word, definition }) => `${word}: ${definition}`).join('. ')}
                    sectionId="vocab"
                    activeSectionId={activeSectionId}
                    onSpeak={speak}
                  />
                </div>
                <div className="reader-content px-5 py-4 grid gap-2 sm:grid-cols-2">
                  {difficultWords.map(({ word, definition }, idx) => (
                    <div
                      key={idx}
                      className="bg-[var(--color-primary)]/5 rounded-xl px-3 py-2.5 border border-[var(--color-primary)]/10"
                    >
                      <p className="font-semibold text-[var(--color-primary)] text-sm capitalize">{word}</p>
                      <p className="text-[var(--color-text)]/70 text-xs mt-0.5 leading-snug">{definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Teks yang disederhanakan (collapsible) */}
            <div className="bg-[var(--color-bg)] rounded-2xl border border-[var(--color-secondary)]/20 shadow-sm overflow-hidden">
              <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--color-secondary)]/10">
                <button
                  onClick={() => setShowFullText(!showFullText)}
                  className="flex items-center gap-2 hover:opacity-75 transition"
                >
                  <span className="font-semibold text-[var(--color-text)] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--color-primary)]" />
                    Teks yang Disederhanakan
                  </span>
                  {showFullText
                    ? <ChevronUp className="w-4 h-4 text-[var(--color-text)]/50" />
                    : <ChevronDown className="w-4 h-4 text-[var(--color-text)]/50" />
                  }
                </button>
                <TTSButton
                  text={simplifiedText}
                  sectionId="fulltext"
                  activeSectionId={activeSectionId}
                  onSpeak={speak}
                />
              </div>
              {showFullText && (
                <div
                  className="reader-content px-5 py-4 text-[var(--color-text)] leading-relaxed"
                >
                  {simplifiedText.split(/\n+/).map((para, idx) => (
                    para.trim() ? <p key={idx} className="mb-4">{para.trim()}</p> : null
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ─── Panel Kanan: Chat ─────────────────────────────────────── */}
          <div className="lg:w-[45%]">
            <div className="sticky top-20 bg-[var(--color-bg)] rounded-2xl border border-[var(--color-secondary)]/20 shadow-sm flex flex-col overflow-hidden"
              style={{ height: 'calc(100vh - 120px)', minHeight: '480px' }}
            >
              {/* Chat header */}
              <div className="flex items-center gap-3 px-5 py-4 bg-[var(--color-primary)] text-white border-b border-[var(--color-primary)]/80">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Tanya Lexi</p>
                  <p className="text-xs text-white/70">Asisten belajar dari dokumen ini</p>
                </div>
              </div>

              {/* Pesan-pesan */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" role="log" aria-live="polite">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-2 ${msg.role === 'assistant' ? 'justify-start' : 'justify-end'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center mt-1">
                        <MessageCircle className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    <div
                      className={`chat-response max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === 'assistant'
                        ? 'bg-[var(--color-primary)]/10 text-[var(--color-text)] rounded-tl-sm'
                        : 'bg-[var(--color-primary)] text-white rounded-tr-sm'
                        }`}
                      style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {/* Loading */}
                {isLoading && (
                  <div className="flex gap-2 justify-start">
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                      <MessageCircle className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-[var(--color-primary)]/10 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-[var(--color-primary)] animate-spin" />
                      <span className="text-sm text-[var(--color-text)]/60">Lexi sedang berpikir...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick suggestions (hanya di awal) */}
              {messages.length === 1 && (
                <div className="px-4 pb-2 flex gap-2 flex-wrap">
                  {[
                    'Apa inti dari dokumen ini?',
                    'Jelaskan kata yang sulit',
                    'Beri contoh dari isi teks',
                  ].map(s => (
                    <button
                      key={s}
                      onClick={() => setInput(s)}
                      className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 transition border border-[var(--color-primary)]/20"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="px-4 py-3 border-t border-[var(--color-secondary)]/20">
                <div className="flex gap-2 items-end">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value)
                      e.target.style.height = 'auto'
                      e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px'
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Tanyakan tentang materi di dokumen ini..."
                    rows={1}
                    disabled={isLoading}
                    className="flex-1 resize-none rounded-xl border-2 border-[var(--color-secondary)]/30 focus:border-[var(--color-primary)] bg-[var(--color-bg)] text-[var(--color-text)] text-sm px-3 py-2.5 outline-none transition overflow-y-auto"
                    style={{ lineHeight: '1.4', maxHeight: '96px' }}
                    aria-label="Pertanyaan untuk Lexi"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || isLoading}
                    className="flex-shrink-0 w-10 h-10 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center hover:bg-[var(--color-primary)]/90 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Kirim"
                  >
                    {isLoading
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Send className="w-4 h-4" />
                    }
                  </button>
                </div>
                <p className="text-xs text-[var(--color-text)]/40 mt-1 text-center">
                  Enter untuk kirim · Shift+Enter untuk baris baru
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Upload Page ──────────────────────────────────────────────────────────

/**
 * Tiga fase:
 *   'upload'     — Zona upload / kamera
 *   'processing' — Ekstrak teks + AI ringkas (auto)
 *   'results'    — Ringkasan + chat
 */
export default function UploadPage() {
  const { processFile } = useFileProcessor()

  const [phase, setPhase] = useState('upload')             // 'upload' | 'processing' | 'results'
  const [selectedFile, setSelectedFile] = useState(null)   // { file, fileType, imagePreviewUrl }
  const [showCamera, setShowCamera] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('')
  const [error, setError] = useState(null)

  // Data hasil AI
  const [fileName, setFileName] = useState('')
  const [simplifiedText, setSimplifiedText] = useState('')
  const [summary, setSummary] = useState([])
  const [difficultWords, setDifficultWords] = useState([])

  // ─── Handler pilih file ────────────────────────────────────────────────────
  const handleFileSelect = useCallback((file, fileType) => {
    setError(null)
    if (fileType === SUPPORTED_TYPES.IMAGE) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setSelectedFile({ file, fileType, imagePreviewUrl: e.target.result })
      }
      reader.readAsDataURL(file)
    } else {
      setSelectedFile({ file, fileType, imagePreviewUrl: null })
    }
  }, [])

  const handleCameraCapture = useCallback((imageDataUrl) => {
    const blob = dataURLtoBlob(imageDataUrl)
    const file = new File([blob], 'camera_capture.jpg', { type: 'image/jpeg' })
    setSelectedFile({ file, fileType: SUPPORTED_TYPES.IMAGE, imagePreviewUrl: imageDataUrl })
    setShowCamera(false)
  }, [])

  // ─── Proses file: ekstrak → AI ringkas ────────────────────────────────────
  const handleProcess = async () => {
    if (!selectedFile) return
    const { file, fileType, imagePreviewUrl } = selectedFile

    setPhase('processing')
    setProgress(0)
    setStatusText(getProgressStatus(fileType, 0))
    setError(null)

    try {
      // Step 1: Ekstrak teks (0–70%)
      const result = await processFile(file, imagePreviewUrl, fileType, (pct) => {
        const mapped = Math.round(pct * 0.7)        // 0–70%
        setProgress(mapped)
        setStatusText(getProgressStatus(fileType, mapped))
      })

      if (!result.text || result.text.trim().length === 0) {
        throw new Error('Tidak ada teks yang berhasil diekstrak. Coba file yang lain atau gunakan kamera.')
      }

      // Step 2: AI ringkas teks (70–100%)
      setProgress(72)
      setStatusText('AI sedang meringkas dan menyederhanakan teks...')

      const aiResponse = await axios.post(`${API_URL}/api/text/simplify`, {
        text: result.text,
      })

      setProgress(100)
      setStatusText('Selesai!')

      const { simplifiedText: st, summary: sm, difficultWords: dw } = aiResponse.data.data

      // Simpan ke state
      setFileName(file.name)
      setSimplifiedText(st)
      setSummary(sm || [])
      setDifficultWords(dw || [])

      // Transisi ke fase hasil
      setTimeout(() => setPhase('results'), 300)

    } catch (err) {
      console.error('Process error:', err)
      const msg =
        err.response?.data?.error?.message ||
        err.message ||
        'Gagal memproses file. Silakan coba lagi.'
      setError(msg)
      setPhase('upload')
      setProgress(0)
    }
  }

  // ─── Reset ke fase upload ──────────────────────────────────────────────────
  const handleReset = () => {
    setSelectedFile(null)
    setPhase('upload')
    setProgress(0)
    setStatusText('')
    setError(null)
    setFileName('')
    setSimplifiedText('')
    setSummary([])
    setDifficultWords([])
  }

  // ─── Camera mode ──────────────────────────────────────────────────────────
  if (showCamera) {
    return <CameraCapture onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />
  }

  // ─── Fase: hasil ──────────────────────────────────────────────────────────
  if (phase === 'results') {
    return (
      <ResultsView
        fileName={fileName}
        simplifiedText={simplifiedText}
        summary={summary}
        difficultWords={difficultWords}
        onReset={handleReset}
      />
    )
  }

  // ─── Fase: upload atau processing ─────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 py-10 md:py-16">
      {/* Judul */}
      <div className="text-center mb-10">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-[var(--color-primary)]/10 items-center justify-center mb-4">
          <Upload className="w-7 h-7 text-[var(--color-primary)]" />
        </div>
        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">
          Upload Dokumen
        </h1>
        <p className="text-[var(--color-text)]/60 text-base">
          Upload file — AI akan meringkas isinya, lalu kamu bisa bertanya langsung tentang materinya.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex gap-2 items-start">
          <span className="text-lg flex-shrink-0">⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {phase === 'upload' && !selectedFile && (
        <div className="space-y-5">
          <UploadZone onFileSelect={handleFileSelect} />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--color-secondary)]/20" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[var(--color-bg)] text-[var(--color-text)]/40">atau</span>
            </div>
          </div>

          <button
            onClick={() => setShowCamera(true)}
            className="w-full py-3 rounded-xl border-2 border-dashed border-[var(--color-secondary)]/30 text-[var(--color-text)]/60 hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)] transition text-sm font-medium"
          >
            📷 Ambil Foto dengan Kamera
          </button>

          {/* Info format yang didukung */}
          <p className="text-center text-xs text-[var(--color-text)]/40">
            Format didukung: JPG, PNG, PDF, DOCX
          </p>
        </div>
      )}

      {phase === 'upload' && selectedFile && (
        <div className="space-y-5">
          <FilePreview
            file={selectedFile.file}
            fileType={selectedFile.fileType}
            imagePreviewUrl={selectedFile.imagePreviewUrl}
            onRemove={() => setSelectedFile(null)}
          />

          <button
            onClick={handleProcess}
            className="w-full py-4 rounded-xl bg-[var(--color-primary)] text-white font-semibold text-base hover:bg-[var(--color-primary)]/90 transition flex items-center justify-center gap-2 shadow-lg shadow-[var(--color-primary)]/20"
          >
            ✨ Proses & Ringkas dengan AI
          </button>
        </div>
      )}

      {phase === 'processing' && (
        <div className="space-y-6 py-4">
          <ProgressBar progress={progress} label={statusText} />

          {/* Langkah visual */}
          <div className="space-y-3">
            {[
              { label: 'Mengekstrak teks dari file', done: progress >= 70 },
              { label: 'AI meringkas dan menyederhanakan', done: progress >= 100 },
              { label: 'Menyiapkan sesi tanya-jawab', done: progress >= 100 },
            ].map((step, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${step.done ? 'bg-green-500' : 'bg-[var(--color-secondary)]/20'
                  }`}>
                  {step.done
                    ? <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    : <div className="w-2 h-2 rounded-full bg-[var(--color-secondary)]/40" />
                  }
                </div>
                <span className={`text-sm transition-colors ${step.done ? 'text-[var(--color-text)]' : 'text-[var(--color-text)]/40'
                  }`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}