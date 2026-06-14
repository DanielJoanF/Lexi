'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import {
  Upload, CheckCircle2, MessageCircle, Send, Loader2,
  RotateCcw, BookOpen, ChevronDown, ChevronUp, Lightbulb,
  Volume2, Square, X, FileText, Image as ImageIcon, File,
  Camera, FolderOpen, Sparkles
} from 'lucide-react'
import axios from 'axios'
import { SUPPORTED_TYPES } from '@/hooks/useFileProcessor'
import { extractTextFromFile } from '@/hooks/useFileExtractor'
import { useAccessibility } from '@/context/AccessibilityContext'
import { useChat } from '@/context/ChatContext'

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

function UploadZone({ onFileSelect, onCameraClick }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const detectFileType = (file) => {
    if (file.type.startsWith('image/')) return SUPPORTED_TYPES.IMAGE
    if (file.type === 'application/pdf') return SUPPORTED_TYPES.PDF
    if (file.type.includes('word') || file.name.endsWith('.docx')) return SUPPORTED_TYPES.DOCX
    return null
  }

  const processFile = (file) => {
    const fileType = detectFileType(file)
    if (!fileType) {
      alert('Format tidak didukung. Gunakan JPG, PNG, PDF, atau DOCX.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file maksimal 10MB.')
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
            ? 'border-blue-500 bg-blue-50 scale-[1.01]' 
            : 'border-gray-300 hover:border-blue-500 hover:bg-gray-50'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 flex items-center justify-center mx-auto mb-4">
          <Upload className="w-10 h-10 text-blue-600" />
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Upload Dokumen
        </h3>
        
        <p className="text-gray-500 text-sm mb-1">
          Drag & drop file di sini
        </p>
        
        <p className="text-gray-400 text-xs mb-5">
          atau
        </p>
        
        <button
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-medium hover:shadow-lg transition-all"
        >
          <FolderOpen className="w-4 h-4" />
          Pilih File dari Komputer
        </button>
        
        <p className="text-xs text-gray-400 mt-5">
          Mendukung: JPG, PNG, PDF, DOCX (Maks. 10MB)
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.docx"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      {onCameraClick && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-400">atau</span>
            </div>
          </div>
          
          <button
            onClick={onCameraClick}
            className="w-full py-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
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
    if (fileType === SUPPORTED_TYPES.IMAGE) return <ImageIcon className="w-10 h-10 text-blue-600" />
    if (fileType === SUPPORTED_TYPES.PDF) return <FileText className="w-10 h-10 text-blue-600" />
    return <File className="w-10 h-10 text-blue-600" />
  }

  const getTypeLabel = () => {
    if (fileType === SUPPORTED_TYPES.IMAGE) return 'Gambar'
    if (fileType === SUPPORTED_TYPES.PDF) return 'PDF'
    return 'Word Document'
  }

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
      {previewUrl ? (
        <div className="relative bg-gray-100 p-4">
          <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto object-contain" />
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center py-8 bg-blue-50">
          {getIcon()}
          <p className="text-sm font-medium text-gray-900 mt-2">{file.name}</p>
          <p className="text-xs text-gray-500">{getTypeLabel()} • {displaySize}</p>
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 p-2 rounded-full hover:bg-white/50 transition"
          >
            <X className="w-4 h-4 text-gray-400" />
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
          <span className="text-sm font-medium text-gray-900">{statusText}</span>
          <span className="text-sm font-bold text-blue-600">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all duration-300"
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
                isActive ? 'bg-green-500' : 'bg-gray-200'
              }`}>
                {isActive && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <span className={`text-sm ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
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
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Dokumen "${fileName}" sudah berhasil diproses!\n\nAku sudah membaca dan meringkas isinya. Ada yang ingin kamu tanyakan?` }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showFullText, setShowFullText] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    try {
      await new Promise(r => setTimeout(r, 1000))
      setMessages(prev => [...prev, { role: 'assistant', content: `Menarik! Tentang "${text}" - Ini adalah respons demo. Di versi lengkap, AI akan menjawab berdasarkan konteks dokumen.` }])
    } catch (error) {
      const errMsg =
        error.response?.data?.error?.message ||
        error.message ||
        'Maaf, terjadi kesalahan. Coba lagi ya.'
      setMessages(prev => [...prev, { role: 'assistant', content: `${errMsg}` }])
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
      <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium">Berhasil diproses: <span className="text-blue-600">{fileName}</span></span>
          </div>
          <button onClick={onReset} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 transition">
            <RotateCcw className="w-4 h-4" />
            Upload file baru
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Panel */}
          <div className="lg:w-1/2 space-y-5">
            {summary.length > 0 && (
              <div className="bg-white rounded-xl border p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-blue-600" />
                    <h2 className="font-semibold text-gray-900">Poin Penting</h2>
                  </div>
                </div>
                <ul className="space-y-3">
                  {summary.map((point, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                      <p className="text-sm leading-relaxed text-gray-700">{point}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {difficultWords.length > 0 && (
              <div className="bg-white rounded-xl border p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <h2 className="font-semibold text-gray-900">Kosakata Sulit</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {difficultWords.map(({ word, definition }, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-blue-50">
                      <p className="font-semibold text-blue-600 capitalize text-sm">{word}</p>
                      <p className="text-xs text-gray-600 mt-1">{definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border p-5 shadow-sm">
              <button onClick={() => setShowFullText(!showFullText)} className="flex items-center justify-between w-full mb-3">
                <span className="font-semibold flex items-center gap-2 text-gray-900">
                  <FileText className="w-4 h-4 text-blue-600" />
                  Teks yang Disederhanakan
                </span>
                {showFullText ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showFullText && (
                <div className="reader-content text-sm leading-relaxed space-y-3 max-h-96 overflow-y-auto text-gray-700">
                  {simplifiedText.split(/\n+/).map((para, idx) => para.trim() && <p key={idx}>{para.trim()}</p>)}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Chat */}
          <div className="lg:w-1/2">
            <div className="sticky top-20 bg-white rounded-xl border shadow-sm flex flex-col overflow-hidden" style={{ height: 'calc(100vh - 120px)', minHeight: '500px' }}>
              <div className="bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5" />
                  <div>
                    <p className="font-semibold">Tanya Lexi</p>
                    <p className="text-xs opacity-80">Asisten belajar dari dokumen ini</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm ${
                      msg.role === 'assistant' 
                        ? 'bg-gray-100 text-gray-800' 
                        : 'bg-blue-600 text-white'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 px-4 py-2 rounded-2xl flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      <span className="text-sm text-gray-500">Lexi mengetik...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {messages.length === 1 && (
                <div className="px-4 pb-2 flex gap-2 flex-wrap">
                  {['Apa inti dokumen ini?', 'Jelaskan kata sulit', 'Buat ringkasan'].map(s => (
                    <button key={s} onClick={() => setInput(s)} className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-blue-600 hover:text-white transition">
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tanyakan tentang materi ini..."
                    rows={1}
                    className="flex-1 resize-none rounded-xl border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                    style={{ minHeight: '44px', maxHeight: '100px' }}
                  />
                  <button onClick={sendMessage} disabled={!input.trim() || isLoading} className="w-11 h-11 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white flex items-center justify-center hover:shadow-lg transition disabled:opacity-50">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-center text-gray-400 mt-2">Enter kirim · Shift+Enter baris baru</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function UploadPage() {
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

  const handleCameraCapture = useCallback((imageDataUrl) => {
    const blob = dataURLtoBlob(imageDataUrl)
    const file = new File([blob], 'camera_capture.jpg', { type: 'image/jpeg' })
    setSelectedFile(file)
    setFileType(SUPPORTED_TYPES.IMAGE)
    setFileName('Foto Kamera')
    setPreviewUrl(imageDataUrl)
    setShowCamera(false)
  }, [])

  const handleProcess = async () => {
    if (!selectedFile || !fileType) return

    setPhase('processing')
    setProgress(0)
    setError(null)

    try {
      // ─── Langkah 1: Ekstrak teks dari file ────────────────────────────
      setStatusText('Membaca file...')
      const { text: extractedText } = await extractTextFromFile(
        selectedFile,
        (pct, status) => {
          setProgress(Math.min(pct, 80)) // Cadangkan 80–100 untuk panggilan AI
          setStatusText(status || 'Memproses...')
        }
      )

      if (!extractedText || extractedText.trim().length < 10) {
        throw new Error('Tidak ada teks yang berhasil diekstrak dari file ini.')
      }

      // ─── Langkah 2: Kirim ke AI untuk disederhanakan ──────────────────
      setProgress(85)
      setStatusText('AI sedang membaca dan menyederhanakan teks...')

      const response = await axios.post(`${API_URL}/api/text/simplify`, {
        text: extractedText.trim(),
        title: selectedFile.name,
      })

      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Gagal memproses teks dengan AI.')
      }

      const data = response.data.data
      setProgress(100)
      setStatusText('Selesai!')

      // ─── Langkah 3: Simpan & tampilkan hasil ──────────────────────────
      setSimplifiedText(data.simplifiedText || '')
      setSummary(data.summary || [])
      setDifficultWords(data.difficultWords || [])

      const newDoc = {
        id: Date.now(),
        fileName: selectedFile.name,
        originalText: extractedText,
        simplifiedText: data.simplifiedText || '',
        summary: data.summary || [],
        difficultWords: data.difficultWords || [],
        createdAt: new Date().toISOString()
      }
      const existingDocs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
      localStorage.setItem('lexi_documents', JSON.stringify([newDoc, ...existingDocs].slice(0, 20)))

      setTimeout(() => setPhase('results'), 500)

    } catch (err) {
      console.error('handleProcess error:', err)
      setError(err.message || 'Gagal memproses file. Coba lagi.')
      setPhase('upload')
    }
  }

  const handleReset = () => {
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
      <div className="fixed inset-0 bg-black z-50 flex flex-col">
        <div className="flex justify-between items-center p-4 bg-black/80 text-white">
          <h2 className="text-lg font-semibold">Ambil Foto</h2>
          <button onClick={() => setShowCamera(false)} className="p-2">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <Camera className="w-16 h-16 text-white mx-auto mb-4" />
            <p className="text-white">Fitur kamera sedang dalam pengembangan</p>
            <button onClick={() => setShowCamera(false)} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl">
              Kembali
            </button>
          </div>
        </div>
      </div>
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
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Dokumen</h1>
        <p className="text-gray-500">Upload file — AI akan meringkas isinya, lalu kamu bisa bertanya langsung</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
          <p className="font-medium">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {phase === 'upload' && !selectedFile && (
        <UploadZone onFileSelect={handleFileSelect} onCameraClick={() => setShowCamera(true)} />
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
            className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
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