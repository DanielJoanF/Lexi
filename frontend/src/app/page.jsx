// src/app/page.jsx - Dengan contoh file langsung
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Upload, Sparkles, Volume2, FileText, Image as ImageIcon, 
  ArrowRight, CheckCircle, Zap, Shield, Clock, Upload as UploadIcon,
  BookOpen, Play, Pause, Loader2
} from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'
import axios from 'axios'
import { extractTextFromFile } from '@/hooks/useFileExtractor'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function HomePage() {
  const router = useRouter()
  const { settings } = useAccessibility()
  const [isDragging, setIsDragging] = useState(false)
  const [isPlayingDemo, setIsPlayingDemo] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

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

  // Proses file contoh
  const processSampleFile = async (type) => {
    setIsProcessing(true)
    
    let sampleText = ''
    let fileName = ''
    
    if (type === 'pdf') {
      fileName = 'contoh-dokumen.pdf'
      sampleText = `Ini adalah contoh dokumen PDF untuk uji coba Lexi.

Lexi adalah AI Reading Assistant yang membantu penderita disleksia membaca dengan lebih mudah. Sistem ini menggunakan teknologi kecerdasan buatan terkini untuk menyederhanakan teks kompleks menjadi bahasa yang lebih mudah dipahami.

Fitur Utama Lexi:
1. Penyederhanaan bahasa dengan AI generatif
2. Text-to-speech dengan highlight kata yang sedang dibaca
3. Font OpenDyslexic khusus untuk penderita disleksia
4. Ringkasan otomatis dari dokumen panjang
5. Penjelasan kata-kata sulit secara otomatis

Lexi dirancang untuk membantu siapa saja yang mengalami kesulitan membaca, termasuk penderita disleksia, disabilitas kognitif, atau mereka yang belajar Bahasa Indonesia sebagai bahasa kedua.`
    } else if (type === 'image') {
      fileName = 'contoh-gambar.jpg'
      sampleText = `Teks yang terdeteksi dari gambar:

Ini adalah contoh teks yang berhasil diekstrak dari sebuah gambar menggunakan teknologi OCR (Optical Character Recognition).

Lexi dapat membaca teks dari foto dokumen, papan tulis, buku, atau gambar apapun yang mengandung tulisan. AI kemudian akan menyederhanakan teks tersebut agar lebih mudah dipahami.`
    } else if (type === 'word') {
      fileName = 'contoh-dokumen.docx'
      sampleText = `Dokumen Word - Panduan Penggunaan Lexi

Lexi adalah aplikasi pembaca dokumen berbasis AI yang dirancang khusus untuk membantu penderita disleksia.

Cara menggunakan Lexi:
Pertama, upload dokumen Anda dalam format PDF, gambar, atau Word. Kedua, tunggu beberapa detik sementara AI membaca dan memproses isi dokumen. Ketiga, baca hasil penyederhanaan yang lebih mudah dipahami, atau dengarkan menggunakan fitur Text-to-Speech.

Lexi mendukung berbagai format file dan dapat memproses dokumen dalam Bahasa Indonesia maupun bahasa asing. Semua teks akan secara otomatis diterjemahkan dan disederhanakan ke dalam Bahasa Indonesia yang mudah dipahami.`
    }
    
    if (sampleText) {
      await sendTextToSimplify(sampleText, fileName)
    }
    
    setIsProcessing(false)
  }

  // Ekstrak teks dari file yang diupload user, lalu sederhanakan
  const processUploadedFile = async (file) => {
    setIsProcessing(true)
    
    try {
      // Ekstrak teks dari file (PDF/gambar/DOCX/teks)
      const { text: extractedText } = await extractTextFromFile(file, () => {})
      
      if (!extractedText || extractedText.trim().length < 10) {
        throw new Error('Tidak ada teks yang berhasil diekstrak dari file ini.')
      }
      
      await sendTextToSimplify(extractedText, file.name)
      
    } catch (error) {
      console.error('Upload error:', error)
      alert(`Gagal memproses file: ${error.message || 'Silakan coba lagi.'}`)
    } finally {
      setIsProcessing(false)
    }
  }
  
  // Kirim teks ke backend untuk disederhanakan AI, simpan hasilnya
  const sendTextToSimplify = async (text, fileName) => {
    try {
      const response = await axios.post(`${API_URL}/api/text/simplify`, {
        text: text.trim(),
        title: fileName,
      })
      
      if (response.data.success) {
        const data = response.data.data
        const newDoc = {
          id: Date.now(),
          fileName: fileName,
          originalText: text,
          simplifiedText: data.simplifiedText || '',
          summary: data.summary || [],
          difficultWords: data.difficultWords || [],
          createdAt: new Date().toISOString()
        }
        
        const existingDocs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
        localStorage.setItem('lexi_documents', JSON.stringify([newDoc, ...existingDocs].slice(0, 20)))
        
        router.push(`/reader/${newDoc.id}`)
      } else {
        throw new Error(response.data.error?.message || 'Gagal memproses dokumen')
      }
    } catch (error) {
      const msg = error.response?.data?.error || error.message || 'Gagal menghubungi server.'
      alert(`Error: ${msg}`)
    }
  }


  const handleUploadClick = () => {
    // Buat input file tersembunyi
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
    { icon: Volume2, title: 'Text-to-Speech', desc: 'Dengarkan teks dengan highlight kata yang sedang dibaca' },
    { icon: BookOpen, title: 'Font Disleksia', desc: 'OpenDyslexic font untuk kenyamanan membaca' },
    { icon: Zap, title: 'Proses Cepat', desc: 'AI memproses dokumen dalam hitungan detik' },
  ]

  return (
    <div className="min-h-screen">
      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-[var(--bg-card)] rounded-2xl p-8 text-center">
            <Loader2 className="w-12 h-12 text-[var(--primary)] animate-spin mx-auto mb-4" />
            <p className="text-[var(--text-primary)] font-medium">Memproses dokumen...</p>
            <p className="text-sm text-[var(--text-muted)] mt-2">AI sedang membaca file contoh</p>
          </div>
        </div>
      )}

      {/* Hero Section - Split Layout seperti remove.bg */}
      <section className="min-h-[calc(100vh-64px)] flex items-center">
        <div className="container-custom py-12 md:py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* LEFT COLUMN - Penjelasan */}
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

              {/* Sample Documents - Langsung proses saat diklik */}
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
                  <span className="text-sm font-medium text-[var(--text-primary)]">Live Demo</span>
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
              className="bg-white text-[var(--primary)] px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2 mx-auto"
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