// src/app/upload/page.jsx - VERSI DENGAN TTS
'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import {
  Upload, CheckCircle2, MessageCircle, Send, Loader2,
  RotateCcw, BookOpen, ChevronDown, ChevronUp, Lightbulb,
  Volume2, Square, X, FileText, Image as ImageIcon, File as FileIcon,
  Camera, FolderOpen, Sparkles
} from 'lucide-react'
import { useFileProcessor, SUPPORTED_TYPES } from '@/hooks/useFileProcessor'
import { useAccessibility } from '@/context/AccessibilityContext'
import { sendChat } from '@/services/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

function getProgressStatus(fileType, progress) {
  if (fileType === SUPPORTED_TYPES.IMAGE) {
    if (progress < 20) return 'Mempersiapkan OCR...'
    if (progress < 40) return 'Membaca teks dari gambar...'
    if (progress < 70) return 'Mengekstrak teks...'
    if (progress < 90) return 'AI sedang meringkas teks...'
    return 'Menyelesaikan...'
  }
  if (fileType === SUPPORTED_TYPES.PDF) {
    if (progress < 30) return 'Memuat dokumen PDF...'
    if (progress < 70) return 'Mengekstrak teks per halaman...'
    if (progress < 90) return 'AI sedang meringkas teks...'
    return 'Menyelesaikan...'
  }
  if (fileType === SUPPORTED_TYPES.DOCX) {
    if (progress < 20) return 'Memuat file Word...'
    if (progress < 60) return 'Membaca isi dokumen...'
    if (progress < 90) return 'AI sedang meringkas teks...'
    return 'Menyelesaikan...'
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

function UploadZone({ onFileSelect, onCameraClick, config }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const detectFileType = (file) => {
    const nameLower = file.name.toLowerCase()
    const allowed = (config?.allowedFormats || ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT']).map(f => f.toLowerCase())

    const isPdfAllowed = allowed.includes('pdf')
    const isImageAllowed = allowed.includes('png') || allowed.includes('jpg') || allowed.includes('jpeg')
    const isDocxAllowed = allowed.includes('docx')
    const isTxtAllowed = allowed.includes('txt')

    if (file.type === 'application/pdf' && isPdfAllowed) return SUPPORTED_TYPES.PDF
    if (file.type.startsWith('image/')) {
      const ext = nameLower.split('.').pop()
      if (allowed.includes(ext) || isImageAllowed) return SUPPORTED_TYPES.IMAGE
    }
    if ((file.type.includes('word') || nameLower.endsWith('.docx')) && isDocxAllowed) return SUPPORTED_TYPES.DOCX
    if ((file.type.startsWith('text/') || nameLower.endsWith('.txt')) && isTxtAllowed) return SUPPORTED_TYPES.TEXT
    
    const fileExt = nameLower.split('.').pop()
    if (allowed.includes(fileExt)) {
      if (fileExt === 'pdf') return SUPPORTED_TYPES.PDF
      if (['png', 'jpg', 'jpeg'].includes(fileExt)) return SUPPORTED_TYPES.IMAGE
      if (fileExt === 'docx') return SUPPORTED_TYPES.DOCX
      if (fileExt === 'txt') return SUPPORTED_TYPES.TEXT
    }
    return null
  }

  const processFile = (file) => {
    const fileType = detectFileType(file)
    const allowedFmts = config?.allowedFormats || ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT']
    const maxMb = config?.maxUploadSize || 10

    if (!fileType) {
      alert(`Format tidak didukung atau dinonaktifkan oleh Admin. Format yang diizinkan: ${allowedFmts.join(', ')}`)
      return
    }
    if (file.size > maxMb * 1024 * 1024) {
      alert(`Ukuran file maksimal ${maxMb}MB.`)
      return
    }
    onFileSelect(file, fileType)
  }

  const handleFileInput = (e) => {
    const file = e.target.files[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false) }}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
          isDragging 
            ? 'border-[var(--primary)] bg-[var(--primary-light)] scale-[1.01]' 
            : 'border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--bg-tertiary)]'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--primary)]/10 to-[var(--secondary)]/10 flex items-center justify-center mx-auto mb-4">
          <Upload className="w-10 h-10 text-[var(--primary)]" />
        </div>
        
        <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
          Upload Dokumen
        </h3>
        
        <p className="text-[var(--text-secondary)] text-sm mb-1">
          Drag & drop file di sini
        </p>
        
        <p className="text-[var(--text-muted)] text-xs mb-5">
          atau
        </p>
        
        <button
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-medium hover:shadow-lg transition-all"
        >
          <FolderOpen className="w-4 h-4" />
          Pilih File dari Komputer
        </button>
        
        <p className="text-xs text-[var(--text-muted)] mt-5">
          Mendukung: {(config?.allowedFormats || ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT']).join(', ')} (Maks. {config?.maxUploadSize || 10}MB)
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          accept={(config?.allowedFormats || ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT'])
            .map(fmt => {
              const f = fmt.toLowerCase()
              if (f === 'pdf') return '.pdf'
              if (f === 'docx') return '.docx'
              if (f === 'txt') return '.txt'
              if (f === 'png') return '.png'
              if (f === 'jpg' || f === 'jpeg') return '.jpg,.jpeg'
              return `.${f}`
            })
            .join(',')}
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      {onCameraClick && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border)]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[var(--bg-card)] text-[var(--text-muted)]">atau</span>
            </div>
          </div>
          
          <button
            onClick={onCameraClick}
            className="w-full py-3 rounded-xl border-2 border-dashed border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--primary-light)] transition-all flex items-center justify-center gap-2"
          >
            <Camera className="w-5 h-5" />
            Ambil Foto dengan Kamera
          </button>
        </>
      )}
    </div>
  )
}

function FilePreviewComponent({ file, fileType, previewUrl, onRemove }) {
  const fileSize = file.size / 1024
  const displaySize = fileSize > 1024 ? `${(fileSize / 1024).toFixed(1)} MB` : `${Math.round(fileSize)} KB`

  const getIcon = () => {
    if (fileType === SUPPORTED_TYPES.IMAGE) return <ImageIcon className="w-10 h-10 text-[var(--primary)]" />
    if (fileType === SUPPORTED_TYPES.PDF) return <FileText className="w-10 h-10 text-[var(--primary)]" />
    return <FileIcon className="w-10 h-10 text-[var(--primary)]" />
  }

  const getTypeLabel = () => {
    if (fileType === SUPPORTED_TYPES.IMAGE) return 'Gambar'
    if (fileType === SUPPORTED_TYPES.PDF) return 'PDF'
    return 'Word Document'
  }

  return (
    <div className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-card)] shadow-sm">
      {previewUrl ? (
        <div className="relative bg-[var(--bg-tertiary)] p-4">
          <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto object-contain" />
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center py-8 bg-[var(--primary-light)]">
          {getIcon()}
          <p className="text-sm font-medium text-[var(--text-primary)] mt-2">{file.name}</p>
          <p className="text-xs text-[var(--text-muted)]">{getTypeLabel()} • {displaySize}</p>
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 p-2 rounded-full hover:bg-white/50 transition"
          >
            <X className="w-4 h-4 text-[var(--text-muted)]" />
          </button>
        </div>
      )}
    </div>
  )
}

function ProcessingComponent({ progress, statusText }) {
  return (
    <div className="space-y-6 py-4">
      <div>
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-[var(--text-primary)]">{statusText}</span>
          <span className="text-sm font-bold text-[var(--primary)]">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-3 bg-[var(--border)] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {[
          { label: 'Membaca file', progress: 30 },
          { label: 'Mengekstrak teks', progress: 70 },
          { label: 'AI meringkas', progress: 90 },
          { label: 'Selesai!', progress: 100 },
        ].map((step, idx) => {
          const isActive = progress >= step.progress
          return (
            <div key={idx} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                isActive ? 'bg-green-500' : 'bg-[var(--border)]'
              }`}>
                {isActive && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <span className={`text-sm ${isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ResultsView({ fileName, simplifiedText, summary, difficultWords, onReset }) {
  const { settings } = useAccessibility()
  const isHighContrast = settings.theme === 'high-contrast'
  
  // State untuk TTS
  const [activeSectionId, setActiveSectionId] = useState(null)
  const activeSpeechRef = useRef(null)     // { text, sectionId }
  const utteranceTokenRef = useRef(0)      // token unik tiap utterance

  // Helper internal: mulai utterance baru dengan kecepatan terkini
  const startUtterance = useCallback((text, sectionId) => {
    window.speechSynthesis.cancel()
    const token = ++utteranceTokenRef.current  // token baru — invalidasi callback utterance lama

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed || 0.9
    utterance.pitch = 1.0

    // Hanya utterance dengan token terkini yang boleh mengubah state
    utterance.onend = () => {
      if (utteranceTokenRef.current === token) {
        setActiveSectionId(null)
        activeSpeechRef.current = null
      }
    }
    utterance.onerror = () => {
      if (utteranceTokenRef.current === token) {
        setActiveSectionId(null)
        activeSpeechRef.current = null
      }
    }

    window.speechSynthesis.speak(utterance)
    setActiveSectionId(sectionId)
    activeSpeechRef.current = { text, sectionId }
  }, [settings.ttsSpeed])

  // ── Restart otomatis saat kecepatan berubah & TTS sedang aktif ──
  useEffect(() => {
    if (activeSpeechRef.current) {
      const { text, sectionId } = activeSpeechRef.current
      startUtterance(text, sectionId)
    }
  }, [settings.ttsSpeed]) // eslint-disable-line react-hooks/exhaustive-deps

  // Fungsi TTS untuk membacakan teks
  const speak = (text, sectionId) => {
    if (!window.speechSynthesis) {
      alert('Browser tidak mendukung text-to-speech')
      return
    }
    // Jika section yang sama diklik, hentikan suara
    if (activeSectionId === sectionId) {
      window.speechSynthesis.cancel()
      setActiveSectionId(null)
      activeSpeechRef.current = null
      return
    }
    startUtterance(text, sectionId)
  }

  // Komponen TTS Button
  const TTSButton = ({ text, sectionId }) => {
    const isActive = activeSectionId === sectionId
    return (
      <button
        onClick={() => speak(text, sectionId)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 text-xs font-medium ${
          isActive
            ? 'bg-amber-500 text-white'
            : 'bg-[var(--primary-light)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white'
        }`}
        aria-label={isActive ? 'Berhenti membaca' : 'Dengarkan'}
      >
        {isActive ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
        <span>{isActive ? 'Berhenti' : 'Dengarkan'}</span>
      </button>
    )
  }


  // State untuk chat
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Dokumen "${fileName}" sudah berhasil diproses!\n\nAku sudah membaca dan meringkas isinya. Ada yang ingin kamu tanyakan?` }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showFullText, setShowFullText] = useState(false)
  const messagesEndRef = useRef(null)

  // High contrast inline styles
  const headerStyle = isHighContrast
    ? { backgroundColor: '#000000', borderBottom: '2px solid #FFFF00' }
    : { background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)' }
  
  const headerTextStyle = isHighContrast
    ? { color: '#FFFF00' }
    : { color: 'white' }
  
  const headerSubTextStyle = isHighContrast
    ? { color: '#FFFF00' }
    : { color: 'rgba(255,255,255,0.8)' }
  
  const iconWrapperStyle = isHighContrast
    ? { backgroundColor: '#FFFF00' }
    : { backgroundColor: 'rgba(255,255,255,0.2)' }
  
  const iconStyle = isHighContrast
    ? { color: '#000000' }
    : { color: 'white' }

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
      const history = updatedMessages.slice(0, -1).map(m => ({
        role: m.role,
        content: m.content,
      }))
      const result = await sendChat(text, history)
      const replyText = typeof result === 'string'
        ? result
        : result?.simplifiedText || result?.reply || JSON.stringify(result)
      setMessages(prev => [...prev, { role: 'assistant', content: replyText }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Maaf, terjadi kesalahan saat menghubungi Lexi. Coba lagi nanti.' }])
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

  return (
    <div className="min-h-screen pb-10">
      <div className="sticky top-0 z-30 bg-[var(--bg-card)] border-b border-[var(--border)] px-4 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium text-[var(--text-primary)]">Berhasil diproses: <span className="text-[var(--primary)]">{fileName}</span></span>
          </div>
          <button onClick={onReset} className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition">
            <RotateCcw className="w-4 h-4" />
            Upload file baru
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Panel */}
          <div className="lg:w-1/2 space-y-5">
            
            {/* Poin Penting dengan TTS */}
            {summary.length > 0 && (
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-[var(--primary)]" />
                    <h2 className="font-semibold text-[var(--text-primary)]">Poin Penting</h2>
                  </div>
                  <TTSButton 
                    text={summary.map((p, i) => `Poin ${i + 1}. ${p}`).join('. ')} 
                    sectionId="summary" 
                  />
                </div>
                <ul className="space-y-3">
                  {summary.map((point, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-[var(--primary-light)] text-[var(--primary)] text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                      <p className="text-sm leading-relaxed text-[var(--text-primary)]">{point}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Kosakata Sulit dengan TTS */}
            {difficultWords.length > 0 && (
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[var(--primary)]" />
                    <h2 className="font-semibold text-[var(--text-primary)]">Kosakata Sulit</h2>
                  </div>
                  <TTSButton 
                    text={difficultWords.map(({ word, definition }) => `${word}: ${definition}`).join('. ')} 
                    sectionId="vocab" 
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {difficultWords.map(({ word, definition }, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[var(--primary-light)]">
                      <p className="font-semibold text-[var(--primary)] capitalize text-sm">{word}</p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Teks yang Disederhanakan dengan TTS */}
            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => setShowFullText(!showFullText)} className="flex items-center gap-2">
                  <span className="font-semibold flex items-center gap-2 text-[var(--text-primary)]">
                    <FileText className="w-4 h-4 text-[var(--primary)]" />
                    Teks yang Disederhanakan
                  </span>
                  {showFullText ? <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" /> : <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />}
                </button>
                <TTSButton text={simplifiedText} sectionId="fulltext" />
              </div>
              {showFullText && (
                <div className="reader-content text-sm leading-relaxed space-y-3 max-h-96 overflow-y-auto text-[var(--text-primary)]">
                  {simplifiedText.split(/\n+/).map((para, idx) => para.trim() && <p key={idx}>{para.trim()}</p>)}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Chat */}
          <div className="lg:w-1/2">
            <div className="sticky top-20 bg-[var(--bg-card)] rounded-xl border border-[var(--border)] shadow-sm flex flex-col overflow-hidden" style={{ height: 'calc(100vh - 120px)', minHeight: '500px' }}>
              
              {/* CHAT HEADER */}
              <div className="px-5 py-4" style={headerStyle}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={iconWrapperStyle}>
                    <MessageCircle className="w-5 h-5" style={iconStyle} />
                  </div>
                  <div>
                    <p className="font-semibold" style={headerTextStyle}>Tanya Lexi</p>
                    <p className="text-xs" style={headerSubTextStyle}>Asisten belajar dari dokumen ini</p>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.role === 'assistant' ? 'items-start' : 'items-end'}`}>
                    <div className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm ${
                      msg.role === 'assistant'
                        ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
                        : 'bg-[var(--primary)] text-white'
                    }`}>
                      {msg.content}
                    </div>
                    {/* Tombol Dengarkan — hanya untuk pesan bot */}
                    {msg.role === 'assistant' && (
                      <div className="mt-1 ml-1">
                        <TTSButton text={msg.content} sectionId={`chat-msg-${idx}`} />
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[var(--bg-tertiary)] px-4 py-2 rounded-2xl flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
                      <span className="text-sm text-[var(--text-secondary)]">Lexi mengetik...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Suggestions */}
              {messages.length === 1 && (
                <div className="px-4 pb-2 flex gap-2 flex-wrap">
                  {['Apa inti dokumen ini?', 'Jelaskan kata sulit', 'Buat ringkasan'].map(s => (
                    <button key={s} onClick={() => setInput(s)} className="text-xs px-3 py-1 rounded-full bg-[var(--border)]/50 text-[var(--text-secondary)] hover:bg-[var(--primary)] hover:text-white transition">
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Area */}
              <div className="p-4 border-t border-[var(--border)]">
                <div className="flex gap-2">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tanyakan tentang materi ini..."
                    rows={1}
                    className="flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-3 text-sm outline-none focus:border-[var(--primary)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    style={{ minHeight: '44px', maxHeight: '100px' }}
                  />
                  <button onClick={sendMessage} disabled={!input.trim() || isLoading} className="w-11 h-11 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white flex items-center justify-center hover:shadow-lg transition disabled:opacity-50">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-center text-[var(--text-muted)] mt-2">Enter kirim · Shift+Enter baris baru</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Komponen Kamera Nyata (getUserMedia) ─────────────────────────────────────
function CameraCapture({ onCapture, onClose }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [camError, setCamError] = useState(null)
  const [isReady, setIsReady] = useState(false)
  const [facingMode, setFacingMode] = useState('environment') // rear cam default

  const startCamera = useCallback(async (mode = facingMode) => {
    // Stop stream lama jika ada
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
    }
    setCamError(null)
    setIsReady(false)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play()
          setIsReady(true)
        }
      }
    } catch (err) {
      setCamError(
        err.name === 'NotAllowedError'
          ? 'Akses kamera ditolak. Izinkan akses kamera di pengaturan browser Anda.'
          : err.name === 'NotFoundError'
          ? 'Kamera tidak ditemukan di perangkat ini.'
          : 'Gagal membuka kamera: ' + err.message
      )
    }
  }, [facingMode])

  useEffect(() => {
    startCamera()
    return () => {
      // Cleanup: matikan semua track saat komponen di-unmount
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCapture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !isReady) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
    // Hentikan kamera sebelum callback
    streamRef.current?.getTracks().forEach(t => t.stop())
    onCapture(dataUrl)
  }

  const toggleCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(next)
    startCamera(next)
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center px-5 py-4 bg-black/70 backdrop-blur-sm">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Camera className="w-5 h-5" /> Ambil Foto
        </h2>
        <div className="flex items-center gap-2">
          {/* Toggle depan/belakang */}
          <button
            onClick={toggleCamera}
            className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition"
            title="Ganti Kamera"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Viewfinder */}
      <div className="flex-1 relative flex items-center justify-center bg-black overflow-hidden">
        {camError ? (
          <div className="text-center px-8">
            <Camera className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <p className="text-white text-sm leading-relaxed">{camError}</p>
            <button
              onClick={() => startCamera()}
              className="mt-5 px-6 py-2 bg-[var(--primary)] text-white rounded-xl text-sm"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
            />
            {/* Overlay frame */}
            {isReady && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-white/40 rounded-2xl"
                  style={{
                    boxShadow: '0 0 0 9999px rgba(0,0,0,0.35)',
                    borderRadius: '1rem'
                  }}
                />
              </div>
            )}
            {!isReady && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
            )}
          </>
        )}
        {/* Canvas tersembunyi untuk capture */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Shutter button */}
      <div className="flex items-center justify-center py-8 bg-black/70 backdrop-blur-sm">
        <button
          onClick={handleCapture}
          disabled={!isReady || !!camError}
          className="w-20 h-20 rounded-full border-4 border-white bg-white/20 hover:bg-white/40
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all duration-200 active:scale-95 flex items-center justify-center"
          title="Ambil Foto"
        >
          <div className="w-14 h-14 rounded-full bg-white" />
        </button>
      </div>
    </div>
  )
}

export default function UploadPage() {
  const { processFile } = useFileProcessor()
  const [phase, setPhase] = useState('upload')
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileType, setFileType] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [showCamera, setShowCamera] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('')
  const [error, setError] = useState(null)
  const [fileName, setFileName] = useState('')
  const [simplifiedText, setSimplifiedText] = useState('')
  const [summary, setSummary] = useState([])
  const [difficultWords, setDifficultWords] = useState([])

  const [config, setConfig] = useState({
    maxUploadSize: 10,
    allowedFormats: ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT', 'PPTX', 'PPT']
  })

  // ── Restore hasil pemrosesan dari sessionStorage saat halaman dibuka ──
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('lexi_upload_result')
      if (saved) {
        const parsed = JSON.parse(saved)
        setFileName(parsed.fileName || '')
        setSimplifiedText(parsed.simplifiedText || '')
        setSummary(Array.isArray(parsed.summary) ? parsed.summary : [])
        setDifficultWords(Array.isArray(parsed.difficultWords) ? parsed.difficultWords : [])
        setPhase('results')
      }
    } catch {}
  }, [])

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch(`${API_URL}/api/admin/settings`)
        const data = await res.json()
        if (data && data.success && data.data) {
          setConfig({
            maxUploadSize: data.data.maxUploadSize || 10,
            allowedFormats: data.data.allowedFormats || ['PDF', 'PNG', 'JPG', 'DOCX']
          })
        }
      } catch (err) {
        console.warn('Gagal memuat konfigurasi upload, menggunakan default.', err.message)
      }
    }
    loadSettings()
  }, [])

  const handleFileSelect = useCallback((file, type) => {
    setError(null)
    setFileType(type)
    setSelectedFile(file)
    setFileName(file.name)
    if (type === SUPPORTED_TYPES.IMAGE) {
      const reader = new FileReader()
      reader.onload = (e) => setPreviewUrl(e.target.result)
      reader.readAsDataURL(file)
    } else {
      setPreviewUrl(null)
    }
  }, [])

  // ── Inti logika pemrosesan — menerima parameter eksplisit (menghindari stale closure) ──
  const runProcess = useCallback(async (file, imagePreviewUrl, type) => {
    if (!file || !type) return

    setPhase('processing')
    setProgress(0)
    setError(null)

    try {
      setStatusText(getProgressStatus(type, 0))

      const result = await processFile(
        file,
        imagePreviewUrl,
        type,
        (p) => {
          setProgress(p)
          setStatusText(getProgressStatus(type, p))
        }
      )

      setSimplifiedText(result.simplifiedText || '')
      setSummary(Array.isArray(result.summary) ? result.summary : [])
      setDifficultWords(Array.isArray(result.difficultWords) ? result.difficultWords : [])

      const newDoc = {
        id: result.documentId || Date.now(),
        fileName: file.name,
        simplifiedText: result.simplifiedText,
        summary: result.summary,
        difficultWords: result.difficultWords,
        createdAt: new Date().toISOString(),
      }
      const existingDocs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
      localStorage.setItem('lexi_documents', JSON.stringify([newDoc, ...existingDocs].slice(0, 20)))

      sessionStorage.setItem('lexi_upload_result', JSON.stringify({
        fileName: file.name,
        simplifiedText: result.simplifiedText,
        summary: result.summary,
        difficultWords: result.difficultWords,
      }))

      setTimeout(() => setPhase('results'), 300)

    } catch (err) {
      setError(err.message || 'Gagal memproses file. Coba lagi.')
      setPhase('upload')
    }
  }, [processFile])

  // Wrapper untuk upload file biasa (membaca dari state)
  const handleProcess = () => runProcess(selectedFile, previewUrl, fileType)

  // Callback kamera — memanggil runProcess langsung dengan data eksplisit
  const handleCameraCapture = useCallback((imageDataUrl) => {
    const blob = dataURLtoBlob(imageDataUrl)
    const file = new File([blob], 'camera_capture.jpg', { type: 'image/jpeg' })
    setSelectedFile(file)
    setFileType(SUPPORTED_TYPES.IMAGE)
    setFileName('Foto Kamera')
    setPreviewUrl(imageDataUrl)
    setShowCamera(false)
    // Langsung proses dengan parameter eksplisit — tidak bergantung state update
    runProcess(file, imageDataUrl, SUPPORTED_TYPES.IMAGE)
  }, [runProcess])

  const handleReset = () => {
    // ── Hapus hasil tersimpan saat user memilih upload file baru ──
    sessionStorage.removeItem('lexi_upload_result')
    setSelectedFile(null)
    setFileType(null)
    setPreviewUrl(null)
    setPhase('upload')
    setProgress(0)
    setError(null)
    setFileName('')
    setSimplifiedText('')
    setSummary([])
    setDifficultWords([])
  }

  if (showCamera) {
    return (
      <CameraCapture
        onCapture={handleCameraCapture}
        onClose={() => setShowCamera(false)}
      />
    )
  }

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

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 md:py-16">
      <div className="text-center mb-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary)]/10 to-[var(--secondary)]/10 flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-[var(--primary)]" />
        </div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Upload Dokumen</h1>
        <p className="text-[var(--text-secondary)]">Upload file — AI akan meringkas isinya, lalu kamu bisa bertanya langsung</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
          <p className="font-medium">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {phase === 'upload' && !selectedFile && (
        <UploadZone onFileSelect={handleFileSelect} onCameraClick={() => setShowCamera(true)} config={config} />
      )}

      {phase === 'upload' && selectedFile && (
        <div className="space-y-5">
          <FilePreviewComponent
            file={selectedFile}
            fileType={fileType}
            previewUrl={previewUrl}
            onRemove={handleReset}
          />
          <button
            onClick={handleProcess}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            Proses & Ringkas dengan AI
          </button>
        </div>
      )}

      {phase === 'processing' && (
        <ProcessingComponent progress={progress} statusText={statusText} />
      )}
    </div>
  )
}