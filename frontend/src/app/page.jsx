// src/app/page.jsx
'use client'

import Link from 'next/link'
import { Upload, FileText, Volume2, ArrowRight, Sparkles } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-secondary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>AI untuk Aksesibilitas Belajar</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-textDark mb-6 leading-tight">
            SiBaca
            <span className="block text-primary text-2xl md:text-3xl mt-2">Pendamping Membaca Cerdas</span>
          </h1>
          <p className="text-lg md:text-xl text-textDark/70 max-w-2xl mx-auto mb-8 leading-relaxed">
            Ubah foto buku atau dokumen menjadi teks yang mudah dibaca, dengan fitur aksesibilitas khusus untuk siswa dengan disleksia dan kesulitan belajar.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/upload">
              <Button size="lg" className="group">
                Mulai Baca
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/history">
              <Button variant="outline" size="lg">
                Lihat History
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white/50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-textDark mb-12">Fitur Utama</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Upload Foto / PDF</h3>
              <p className="text-textDark/70">Ambil foto buku atau upload dokumen, sistem akan mengekstrak teks secara otomatis</p>
            </Card>
            <Card className="text-center p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Sederhanakan Teks</h3>
              <p className="text-textDark/70">AI akan menyederhanakan bahasa agar lebih mudah dipahami</p>
            </Card>
            <Card className="text-center p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Volume2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Dengarkan</h3>
              <p className="text-textDark/70">Fitur text-to-speech dengan highlight kata yang sedang dibaca</p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}