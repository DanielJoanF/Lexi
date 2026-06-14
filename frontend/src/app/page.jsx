// src/app/page.jsx - Perbaikan tombol untuk High Contrast
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Upload, Sparkles, Volume2, FileText, Image as ImageIcon, 
  ArrowRight, CheckCircle, Zap, Shield, Clock, Upload as UploadIcon,
  BookOpen, Play, Pause, Loader2
} from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function HomePage() {
  const router = useRouter()
  const { settings } = useAccessibility()
  const [isDragging, setIsDragging] = useState(false)
  const [isPlayingDemo, setIsPlayingDemo] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const isHighContrast = settings.theme === 'high-contrast'

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      processUploadedFile(file)
    }
  }, [])

  const processSampleFile = async (type) => {
    setIsProcessing(true)
    
    let fileName = ''
    let mockText = ''
    
    if (type === 'pdf') {
      fileName = 'contoh-dokumen.pdf'
      mockText = `Ini adalah contoh dokumen PDF untuk uji coba Lexi.\n\nLexi adalah AI Reading Assistant yang membantu penderita disleksia membaca dengan lebih mudah.`
    } 
    else if (type === 'image') {
      fileName = 'contoh-gambar.jpg'
      mockText = `Contoh gambar untuk uji coba Lexi. Teks ini diekstrak dari file gambar.`
    }
    else {
      fileName = 'contoh-dokumen.docx'
      mockText = `Ini adalah contoh dokumen Word untuk uji coba Lexi.\n\nLexi adalah asisten membaca berbasis AI.`
    }
    
    await new Promise(r => setTimeout(r, 1500))
    
    const newDoc = {
      id: Date.now(),
      fileName: fileName,
      originalText: mockText,
      simplifiedText: mockText,
      summary: ['Poin penting pertama', 'Poin penting kedua', 'Kesimpulan'],
      difficultWords: [{ word: 'contoh', definition: 'Contoh adalah sesuatu yang dapat dijadikan pola' }],
      createdAt: new Date().toISOString()
    }
    
    const existingDocs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
    localStorage.setItem('lexi_documents', JSON.stringify([newDoc, ...existingDocs].slice(0, 20)))
    
    setIsProcessing(false)
    router.push(`/reader/${newDoc.id}`)
  }

  const processUploadedFile = async (file) => {
    setIsProcessing(true)
    
    await new Promise(r => setTimeout(r, 2000))
    
    const extractedText = `File: ${file.name}\nUkuran: ${(file.size / 1024).toFixed(2)} KB\n\nIni adalah teks yang diekstrak dari file yang Anda upload.`
    
    const newDoc = {
      id: Date.now(),
      fileName: file.name,
      originalText: extractedText,
      simplifiedText: extractedText,
      summary: ['Dokumen berhasil diupload ke Lexi', 'AI siap membantu Anda membaca'],
      difficultWords: [],
      createdAt: new Date().toISOString()
    }
    
    const existingDocs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
    localStorage.setItem('lexi_documents', JSON.stringify([newDoc, ...existingDocs].slice(0, 20)))
    
    setIsProcessing(false)
    router.push(`/reader/${newDoc.id}`)
  }

  const handleUploadClick = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*,.pdf,.docx'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) processUploadedFile(file)
    }
    input.click()
  }

  const features = [
    { icon: Sparkles, title: 'AI Penyederhanaan Bahasa', desc: 'AI menyederhanakan teks menjadi lebih mudah dipahami' },
    { icon: Volume2, title: 'Text-to-Speech', desc: 'Dengarkan teks dengan highlight kata' },
    { icon: BookOpen, title: 'Font Disleksia', desc: 'OpenDyslexic font untuk kenyamanan membaca' },
    { icon: Zap, title: 'Proses Cepat', desc: 'AI memproses dokumen dalam hitungan detik' },
  ]

  // High contrast styles untuk tombol
  const ctaButtonStyle = isHighContrast
    ? { backgroundColor: '#FFFF00', color: '#000000', border: '2px solid #FFFF00' }
    : { backgroundColor: 'white', color: 'var(--primary)' }

  return (
    <div className="min-h-screen">
      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] rounded-2xl p-8 text-center">
            <Loader2 className="w-12 h-12 text-[var(--primary)] animate-spin mx-auto mb-4" />
            <p className="text-[var(--text-primary)] font-medium">Memproses dokumen...</p>
            <p className="text-sm text-[var(--text-muted)] mt-2">AI sedang membaca file</p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="min-h-[calc(100vh-64px)] flex items-center">
        <div className="container-custom py-12 md:py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* LEFT COLUMN */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--primary-light)] text-[var(--primary)] text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>100% Otomatis dan Gratis</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[var(--text-primary)] mb-6 leading-tight">
                Baca Jadi{' '}
                <span className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] bg-clip-text text-transparent">
                  Lebih Mudah
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-[var(--text-secondary)] mb-8 leading-relaxed">
                Upload PDF, gambar, atau dokumen Word — AI akan membaca, meringkas, 
                dan menyederhanakan bahasa untuk kenyamanan membaca Anda.
              </p>

              <div className="space-y-4 mb-8">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[var(--primary-light)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4 text-[var(--primary)]" />
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">{feature.title}</span>
                      <p className="text-sm text-[var(--text-secondary)]">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-[var(--text-muted)]">
                <span className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)]">PDF</span>
                <span className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)]">JPG/PNG</span>
                <span className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)]">DOCX</span>
                <span className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)]">Maks. 10MB</span>
              </div>
            </div>

            {/* RIGHT COLUMN - Upload Area */}
            <div>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer ${
                  isDragging
                    ? 'border-[var(--primary)] bg-[var(--primary-light)] scale-[1.01]'
                    : 'border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                <div className="flex flex-col items-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[var(--primary)]/10 to-[var(--secondary)]/10 flex items-center justify-center">
                    <UploadIcon className="w-12 h-12 text-[var(--primary)]" />
                  </div>
                  
                  <div className="text-center">
                    <p className="text-xl font-semibold text-[var(--text-primary)]">Upload Dokumen</p>
                    <p className="text-sm text-[var(--text-muted)] mt-2">
                      atau drop file, paste gambar atau URL
                    </p>
                  </div>
                  
                  <button 
                    onClick={handleUploadClick}
                    className="mt-2 px-8 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-medium hover:shadow-lg transition-all"
                  >
                    Pilih File
                  </button>
                </div>
              </div>

              {/* Sample Documents */}
              <div className="mt-6 text-center">
                <p className="text-sm text-[var(--text-muted)] mb-3">Tidak ada dokumen? Coba salah satu dari ini:</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => processSampleFile('pdf')}
                    disabled={isProcessing}
                    className="px-4 py-2 rounded-full bg-[var(--border)]/50 text-[var(--text-secondary)] text-sm hover:bg-[var(--primary)] hover:text-white transition disabled:opacity-50"
                  >
                    Contoh PDF
                  </button>
                  <button
                    onClick={() => processSampleFile('image')}
                    disabled={isProcessing}
                    className="px-4 py-2 rounded-full bg-[var(--border)]/50 text-[var(--text-secondary)] text-sm hover:bg-[var(--primary)] hover:text-white transition disabled:opacity-50"
                  >
                    Contoh Gambar
                  </button>
                  <button
                    onClick={() => processSampleFile('word')}
                    disabled={isProcessing}
                    className="px-4 py-2 rounded-full bg-[var(--border)]/50 text-[var(--text-secondary)] text-sm hover:bg-[var(--primary)] hover:text-white transition disabled:opacity-50"
                  >
                    Contoh Word
                  </button>
                </div>
              </div>

              {/* Live Demo Preview */}
              <div className="mt-8 p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)]">
                <div className="flex items-center gap-3 mb-3">
                  <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">Fitur Baca</span>
                  <span className="text-xs text-[var(--text-muted)]">Dengarkan contoh suara Lexi</span>
                </div>
                <div className="bg-[var(--bg-card)] rounded-lg p-3 mb-3">
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    "Halo! Saya Lexi, asisten AI Anda. Saya akan membantu Anda membaca dengan lebih nyaman."
                  </p>
                </div>
                <button
                  onClick={() => setIsPlayingDemo(!isPlayingDemo)}
                  className="flex items-center gap-2 text-sm text-[var(--primary)] hover:underline"
                >
                  {isPlayingDemo ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlayingDemo ? 'Memberhentikan demo...' : 'Putar contoh suara'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-[var(--bg-secondary)]">
        <div className="container-custom">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-[var(--text-primary)] mb-12">
            Cara Kerja
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { number: '1', title: 'Upload Dokumen', desc: 'Pilih file PDF, gambar, atau Word dari perangkat Anda' },
              { number: '2', title: 'AI Proses & Ringkas', desc: 'AI membaca, meringkas, dan menyederhanakan bahasa' },
              { number: '3', title: 'Baca & Simak', desc: 'Baca dengan font disleksia atau dengarkan suaranya' },
            ].map((step, idx) => (
              <div key={idx} className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {step.number}
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-2">{step.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Perbaikan tombol untuk High Contrast */}
      <section className="py-16">
        <div className="container-custom text-center">
          <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] rounded-2xl p-8 md:p-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Siap Membaca Lebih Nyaman?
            </h2>
            <p className="text-white/90 mb-6">
              Gratis, tanpa daftar, langsung pakai
            </p>
            <button 
              onClick={handleUploadClick}
              className="px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2 mx-auto"
              style={ctaButtonStyle}
            >
              <Upload className="w-5 h-5" />
              Upload Sekarang
            </button>
            <p className="text-white/70 text-sm mt-4">Tidak perlu kartu kredit · Tanpa registrasi</p>
          </div>
        </div>
      </section>
    </div>
  )
}