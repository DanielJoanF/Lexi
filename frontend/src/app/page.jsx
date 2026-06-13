// src/app/page.jsx
'use client'

import Link from 'next/link'
import { 
  Upload, 
  Volume2, 
  ArrowRight, 
  Sparkles, 
  Camera, 
  Bot, 
  Type, 
  Search, 
  Contrast, 
  BookOpen, 
  CheckCircle2 
} from 'lucide-react'
import Button from '@/components/common/Button'
import Card from '@/components/common/Card'

// Menggunakan Icon Komponen kustom dari Lucide untuk menggantikan emoji langkah-langkah
const HOW_IT_WORKS = [
  {
    step: 1,
    icon: Camera, // Menggantikan emoji 📸
    color: 'bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
    title: 'Upload atau Foto Dokumen',
    desc: 'Pilih file gambar, PDF, atau DOCX dari perangkatmu — atau ambil foto langsung menggunakan kamera.',
  },
  {
    step: 2,
    icon: Bot, // Menggantikan emoji 🤖
    color: 'bg-purple-100 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400',
    title: 'AI Menyederhanakan Teks',
    desc: 'Klik tombol "Sederhanakan Teks". AI kami akan membuat kalimat lebih pendek, mudah dipahami, dan menjelaskan kata-kata sulit.',
  },
  {
    step: 3,
    icon: Volume2, // Menggantikan emoji 🎧
    color: 'bg-green-100 text-green-600 dark:bg-green-950/50 dark:text-green-400',
    title: 'Baca atau Dengarkan',
    desc: 'Atur ukuran huruf, jarak baris, dan font khusus disleksia. Tekan tombol ▶ untuk mendengarkan teks dibacakan.',
  },
]

const FEATURES = [
  {
    icon: Upload,
    title: 'Upload Foto / PDF / DOCX',
    desc: 'Ambil foto buku atau upload dokumen — sistem mengekstrak teks secara otomatis',
  },
  {
    icon: Sparkles,
    title: 'Sederhanakan dengan AI',
    desc: 'AI menyederhanakan bahasa, meringkas isi, dan menjelaskan kata sulit',
  },
  {
    icon: Volume2,
    title: 'Dengarkan dengan TTS',
    desc: 'Text-to-speech dengan highlight kata yang sedang dibaca secara langsung di teks',
  },
]

// Memetakan tips aksesibilitas langsung dengan komponen Icon Lucide, bukan emoji string lagi
const TIPS_ACCESSIBILITY = [
  { tip: 'Gunakan font OpenDyslexic di panel aksesibilitas (⚙) saat membaca', icon: Type },
  { tip: 'Atur ukuran teks hingga 200% jika diperlukan', icon: Search },
  { tip: 'Aktifkan "Dengarkan" untuk mengikuti teks dengan suara', icon: Volume2 },
  { tip: 'Gunakan mode Kontras Tinggi di lingkungan terang', icon: Contrast },
  { tip: 'Klik kata yang digarisbawahi untuk melihat definisi', icon: BookOpen },
  { tip: 'Baca ringkasan AI terlebih dahulu sebelum teks penuh', icon: CheckCircle2 },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/5 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 text-[var(--color-primary)] px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>AI Pendamping Aksesibilitas Membaca</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-[var(--color-text)] mb-6 leading-tight">
            Lexi
            <span className="block text-[var(--color-primary)] text-2xl md:text-3xl mt-2 font-semibold">
              Pendamping Membaca Cerdas untuk Disleksia
            </span>
          </h1>
          <p className="text-lg md:text-xl text-[var(--color-text)]/70 max-w-2xl mx-auto mb-8 leading-relaxed">
            Ubah foto buku, PDF, atau dokumen Word menjadi teks yang lebih mudah dibaca —
            dengan AI penyederhanaan bahasa, font khusus disleksia, and fitur baca nyaring.
          </p>
          
          <p className="text-md text-text/60 max-w-xl mx-auto mb-10">
            Dirancang khusus untuk membantu anak dengan disleksia, low vision, ADHD, dan mereka yang butuh lingkungan membaca minim distraksi.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/upload">
              <Button size="lg" className="group gap-2">
                Mulai Baca Sekarang
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            {/* Tombol Lihat Riwayat Dihapus Agar Selaras dengan Struktur Terbaru */}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CARA MENGGUNAKAN — 3 Langkah Sederhana
      ══════════════════════════════════════ */}
      <section className="py-16 bg-[var(--color-primary)]/5">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[var(--color-text)] mb-3">
              Cara Menggunakan Lexi
            </h2>
            <p className="text-[var(--color-text)]/60 max-w-xl mx-auto">
              Hanya 3 langkah mudah untuk mulai membaca dengan lebih nyaman
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-10 left-[calc(16.67%+1rem)] right-[calc(16.67%+1rem)] h-0.5 bg-[var(--color-primary)]/20" />

            {HOW_IT_WORKS.map((item) => {
              const StepIcon = item.icon
              return (
                <div key={item.step} className="relative flex flex-col items-center text-center">
                  <div className="relative z-10 mb-4">
                    <div className={`w-20 h-20 rounded-2xl ${item.color} flex items-center justify-center mb-2 mx-auto shadow-md`}>
                      {/* Render Icon Komponen Baru Menggantikan Emoji Teks */}
                      <StepIcon className="w-8 h-8" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center shadow">
                      {item.step}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[var(--color-text)]/65 text-sm leading-relaxed max-w-xs">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="text-center mt-10">
            <Link href="/upload">
              <Button size="lg" className="gap-2">
                <Camera className="w-5 h-5" />
                Coba Sekarang — Gratis
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FITUR UTAMA
      ══════════════════════════════════════ */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-[var(--color-text)] mb-12">
            Fitur Utama
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((feat, idx) => (
              <Card key={idx} className="text-center p-6">
                <div className="w-16 h-16 bg-[var(--color-primary)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <feat.icon className="w-8 h-8 text-[var(--color-primary)]" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-[var(--color-text)]">{feat.title}</h3>
                <p className="text-[var(--color-text)]/70 text-sm leading-relaxed">{feat.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          TIPS AKSESIBILITAS
      ══════════════════════════════════════ */}
      <section className="py-12 bg-[var(--color-primary)]/5">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-[var(--color-text)] mb-6 text-center">
            Tips untuk Membaca Lebih Nyaman
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {TIPS_ACCESSIBILITY.map((item, idx) => {
              const TipIcon = item.icon
              return (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-[var(--color-bg)] border border-[var(--color-secondary)]/15">
                  <div className="p-1.5 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex-shrink-0">
                    {/* Render Icon Komponen Khusus sebagai Pengganti Emoji Tips */}
                    <TipIcon className="w-5 h-5" />
                  </div>
                  <p className="text-sm text-[var(--color-text)]/80 leading-relaxed pt-0.5">{item.tip}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}