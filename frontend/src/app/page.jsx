// src/app/page.jsx
'use client'

import Link from 'next/link'
import { Camera, Sparkles, Volume2, ArrowRight } from 'lucide-react'
import Button from '@/components/common/Button'
import Card from '@/components/common/Card'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg transition-colors">
      {/* Hero Section */}
      <section className="py-16 md:py-24 text-center">
        <div className="max-w-container mx-auto px-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            <span>AI Pendamping Aksesibilitas Membaca</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-text mb-6 leading-tight">
            Lexi
          </h1>
          
          <p className="text-xl md:text-2xl text-text/80 max-w-2xl mx-auto mb-4 leading-relaxed">
            Membaca jadi lebih mudah, tenang, dan nyaman.
          </p>
          
          <p className="text-md text-text/60 max-w-xl mx-auto mb-10">
            Dirancang khusus untuk membantu anak dengan disleksia, low vision, ADHD, dan mereka yang butuh lingkungan membaca minim distraksi.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/upload">
              <Button size="lg" className="group">
                Mulai Membaca
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-primary/5">
        <div className="max-w-container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-8 border-transparent hover:border-primary/20 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Camera className="w-8 h-8 text-primary" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-text mb-3">Upload Foto</h2>
              <p className="text-text/70 leading-relaxed">
                Ambil foto buku atau dokumen Anda, sistem akan mengekstrak teksnya secara otomatis agar bisa dibaca.
              </p>
            </Card>
            
            <Card className="text-center p-8 border-transparent hover:border-primary/20 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8 text-primary" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-text mb-3">Sederhanakan Teks</h2>
              <p className="text-text/70 leading-relaxed">
                Teks yang rumit disederhanakan oleh AI, dengan kata-kata sulit yang bisa diklik untuk melihat penjelasan.
              </p>
            </Card>
            
            <Card className="text-center p-8 border-transparent hover:border-primary/20 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Volume2 className="w-8 h-8 text-primary" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-text mb-3">Dengarkan</h2>
              <p className="text-text/70 leading-relaxed">
                Dengarkan teks yang dibacakan, sangat berguna untuk mengurangi beban kognitif saat membaca teks panjang.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}