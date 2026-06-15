// src/app/page.jsx - Perbaikan Live Demo suara
'use client'

import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Upload, Sparkles, Volume2, FileText, 
  CheckCircle, Zap, BookOpen, Play, Pause, Loader2,
  HelpCircle, ChevronDown, ChevronUp, Info, Users, Award
} from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function HomePage() {
  const router = useRouter()
  const { settings } = useAccessibility()
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('')
  const [openFaq, setOpenFaq] = useState(null)
  
  // State untuk Live Demo suara
  const [isPlayingDemo, setIsPlayingDemo] = useState(false)
  const utteranceRef = useRef(null)

  const isHighContrast = settings.theme === 'high-contrast'

  // Fungsi untuk memutar suara demo
  const playDemoAudio = () => {
    // Hentikan suara yang sedang berjalan
    if (utteranceRef.current) {
      window.speechSynthesis.cancel()
      utteranceRef.current = null
      setIsPlayingDemo(false)
      return
    }

    const text = "Halo! Saya Lexi, asisten AI Anda. Saya akan membantu Anda membaca dengan lebih nyaman."
    
    // Cek apakah browser mendukung Speech Synthesis
    if (!window.speechSynthesis) {
      alert('Browser Anda tidak mendukung fitur text-to-speech. Silakan gunakan Chrome, Edge, atau Safari terbaru.')
      return
    }

    // Hentikan suara yang sedang berjalan
    window.speechSynthesis.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID' // Bahasa Indonesia
    utterance.rate = 0.9 // Kecepatan bicara (0.8 - 1.2)
    utterance.pitch = 1.0 // Nada suara
    utterance.volume = 1.0 // Volume
    
    utterance.onstart = () => {
      setIsPlayingDemo(true)
      console.log('Demo audio started')
    }
    
    utterance.onend = () => {
      setIsPlayingDemo(false)
      utteranceRef.current = null
      console.log('Demo audio ended')
    }
    
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event)
      setIsPlayingDemo(false)
      utteranceRef.current = null
      alert('Gagal memutar suara. Silakan coba lagi.')
    }
    
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  // Hentikan suara saat komponen unmount
  const stopDemoAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsPlayingDemo(false)
    utteranceRef.current = null
  }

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

  const processUploadedFile = async (file) => {
    setIsProcessing(true)
    setProgress(0)
    setStatusText('Membaca file...')
    
    for (let i = 0; i <= 100; i += 25) {
      setProgress(i)
      await new Promise(r => setTimeout(r, 500))
      if (i === 25) setStatusText('Mengekstrak teks...')
      if (i === 50) setStatusText('AI sedang membaca...')
      if (i === 75) setStatusText('Menyederhanakan bahasa...')
      if (i === 100) setStatusText('Selesai!')
    }
    
    const extractedText = `File: ${file.name}\nUkuran: ${(file.size / 1024).toFixed(2)} KB\n\nIni adalah teks yang diekstrak dari file yang Anda upload.`
    
    const newDoc = {
      id: Date.now(),
      fileName: file.name,
      originalText: extractedText,
      simplifiedText: extractedText,
      summary: [
        'Dokumen berhasil diupload ke Lexi',
        'AI siap membantu Anda membaca',
        'Gunakan fitur text-to-speech untuk mendengarkan'
      ],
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
    { icon: Sparkles, title: 'AI Penyederhanaan Bahasa', desc: 'Menyederhanakan teks menjadi mudah dipahami' },
    { icon: Volume2, title: 'Text-to-Speech', desc: 'Dengarkan dengan highlight kata' },
    { icon: BookOpen, title: 'Font Disleksia', desc: 'OpenDyslexic untuk kenyamanan membaca' },
    { icon: Zap, title: 'Proses Cepat', desc: 'AI memproses dalam hitungan detik' },
  ]

  const faqs = [
    {
      question: 'Apa itu Lexi?',
      answer: 'Lexi adalah AI Reading Assistant yang membantu penderita disleksia, low vision, dan ADHD membaca dengan lebih mudah. Lexi menyederhanakan bahasa, menyediakan font khusus disleksia (OpenDyslexic), dan fitur text-to-speech.'
    },
    {
      question: 'Siapa yang bisa menggunakan Lexi?',
      answer: 'Lexi dirancang khusus untuk membantu anak dengan disleksia, low vision, ADHD, dan siapa saja yang membutuhkan lingkungan membaca minim distraksi.'
    },
    {
      question: 'Apakah Lexi gratis?',
      answer: 'Ya, Lexi sepenuhnya gratis digunakan tanpa perlu registrasi atau kartu kredit.'
    },
    {
      question: 'Format file apa saja yang didukung?',
      answer: 'Lexi mendukung PDF, gambar (JPG/PNG), dan dokumen Word (DOCX). Ukuran file maksimal 10MB.'
    },
    {
      question: 'Bagaimana cara kerja AI Lexi?',
      answer: 'AI Lexi akan membaca dan mengekstrak teks dari dokumen, menyederhanakan bahasa, membuat ringkasan, dan menjelaskan kata-kata sulit.'
    }
  ]

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const ctaButtonStyle = isHighContrast
    ? { backgroundColor: '#FFFF00', color: '#000000', border: '2px solid #FFFF00' }
    : { backgroundColor: 'white', color: 'var(--primary)' }

  return (
    <div className="min-h-screen">
      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] rounded-2xl p-8 text-center max-w-sm w-full">
            <Loader2 className="w-12 h-12 text-[var(--primary)] animate-spin mx-auto mb-4" />
            <p className="text-[var(--text-primary)] font-medium text-lg">{statusText}</p>
            <div className="mt-4 w-full bg-[var(--border)] rounded-full h-2">
              <div className="bg-[var(--primary)] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm text-[var(--text-muted)] mt-3">{progress}%</p>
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

            {/* RIGHT COLUMN */}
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
                    <Upload className="w-12 h-12 text-[var(--primary)]" />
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

              {/* Live Demo Preview - DIPERBAIKI */}
              <div className="mt-8 p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)]">
                <div className="flex items-center gap-3 mb-3">
                  <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">Live Demo</span>
                  <span className="text-xs text-[var(--text-muted)]">Dengarkan contoh suara Lexi</span>
                </div>
                <div className="bg-[var(--bg-card)] rounded-lg p-3 mb-3">
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    "Halo! Saya Lexi, asisten AI Anda. Saya akan membantu Anda membaca dengan lebih nyaman."
                  </p>
                </div>
                <button
                  onClick={playDemoAudio}
                  className="flex items-center gap-2 text-sm text-[var(--primary)] hover:underline transition-all duration-200"
                >
                  {isPlayingDemo ? (
                    <>
                      <div className="w-4 h-4 rounded-full bg-[var(--primary)] animate-pulse" />
                      <span>Sedang memutar suara...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Putar contoh suara</span>
                    </>
                  )}
                </button>
                {isPlayingDemo && (
                  <button
                    onClick={stopDemoAudio}
                    className="ml-4 text-xs text-[var(--text-muted)] hover:text-[var(--error)] transition"
                  >
                    Hentikan
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latar Belakang Section */}
      <section className="py-16 bg-[var(--bg-secondary)]">
        <div className="container-custom">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--primary-light)] text-[var(--primary)] text-sm font-medium mb-4">
              <Info className="w-4 h-4" />
              <span>Tentang Lexi</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-4">
              Latar Belakang
            </h2>
            <p className="text-[var(--text-secondary)] max-w-3xl mx-auto leading-relaxed">
              Lexi lahir dari keprihatinan terhadap kesulitan yang dialami penderita disleksia 
              dalam membaca teks panjang. Disleksia mempengaruhi 10-20% populasi dunia, 
              namun masih sedikit alat bantu membaca yang terjangkau dan mudah diakses.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="card-modern p-6 text-center">
              <Users className="w-12 h-12 text-[var(--primary)] mx-auto mb-3" />
              <p className="text-3xl font-bold text-[var(--primary)] mb-1">10-20%</p>
              <p className="text-sm text-[var(--text-secondary)]">Populasi dunia mengalami disleksia</p>
            </div>
            <div className="card-modern p-6 text-center">
              <Award className="w-12 h-12 text-[var(--primary)] mx-auto mb-3" />
              <p className="text-3xl font-bold text-[var(--primary)] mb-1">100%</p>
              <p className="text-sm text-[var(--text-secondary)]">Gratis tanpa biaya</p>
            </div>
            <div className="card-modern p-6 text-center">
              <Sparkles className="w-12 h-12 text-[var(--primary)] mx-auto mb-3" />
              <p className="text-3xl font-bold text-[var(--primary)] mb-1">AI-Powered</p>
              <p className="text-sm text-[var(--text-secondary)]">Teknologi kecerdasan buatan</p>
            </div>
          </div>

          <div className="mt-8 p-6 rounded-xl bg-[var(--primary-light)] border border-[var(--border)]">
            <p className="text-[var(--text-primary)] leading-relaxed text-center">
              <strong className="text-[var(--primary)]">Misi Lexi:</strong> Memberikan akses membaca yang nyaman 
              dan inklusif bagi semua orang, terutama mereka yang memiliki kebutuhan khusus seperti disleksia, 
              low vision, dan ADHD. Dengan teknologi AI, Lexi menyederhanakan bahasa dan menyajikan teks 
              dalam format yang mudah dipahami.
            </p>
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section className="py-16">
        <div className="container-custom">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-[var(--text-primary)] mb-12">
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

      {/* FAQ Section */}
      <section className="py-16 bg-[var(--bg-secondary)]">
        <div className="container-custom max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--primary-light)] text-[var(--primary)] text-sm font-medium mb-4">
              <HelpCircle className="w-4 h-4" />
              <span>QnA</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-4">
              Pertanyaan Umum
            </h2>
            <p className="text-[var(--text-secondary)]">
              Segala yang perlu Anda ketahui tentang Lexi
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="card-modern overflow-hidden">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left transition-all duration-200 hover:bg-[var(--bg-tertiary)]"
                >
                  <span className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[var(--primary)]" />
                    {faq.question}
                  </span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-[var(--text-muted)]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
                  )}
                </button>
                
                {openFaq === index && (
                  <div className="px-6 pb-4 pt-0 border-t border-[var(--border)] mt-2">
                    <p className="text-[var(--text-secondary)] leading-relaxed pt-3">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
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