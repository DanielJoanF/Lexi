// src/app/history/page.jsx
'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import HistoryList from '@/components/dashboard/HistoryList'
import Card from '@/components/common/Card'
import { BookOpen, Search, Trash2 } from 'lucide-react'


export default function HistoryPage() {
  const [documents, setDocuments] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = () => {
    const docs = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
    setDocuments(docs)
  }

  const handleDelete = (id) => {
    const updated = documents.filter(doc => doc.id !== id)
    localStorage.setItem('sibaca_temp_doc', JSON.stringify(updated))
    setDocuments(updated)
  }

  const filteredAndSortedDocs = useMemo(() => {
    let filtered = documents

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(doc => 
        (doc.originalText && doc.originalText.toLowerCase().includes(q)) ||
        (doc.simplifiedText && doc.simplifiedText.toLowerCase().includes(q)) ||
        new Date(doc.createdAt).toLocaleDateString('id-ID').includes(q)
      )
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt)
      const dateB = new Date(b.createdAt)
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB
    })
  }, [documents, searchQuery, sortOrder])

  return (
    <div className="max-w-container mx-auto px-4 py-8 md:py-12 bg-bg transition-colors min-h-[80vh]">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-text mb-3">
          Riwayat Bacaan
        </h1>
        <p className="text-text/70 text-lg">
          Dokumen yang sudah pernah Anda baca
        </p>
      </div>

      {documents.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-between items-center max-w-4xl mx-auto">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-text/40" aria-hidden="true" />
            <input
              type="text"
              placeholder="Cari dokumen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-secondary/20 rounded-lg text-text focus:border-primary focus:ring-1 focus:ring-primary min-h-touch outline-none transition-shadow"
              aria-label="Cari dokumen"
            />
          </div>
          
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full sm:w-auto px-4 py-2 bg-white border border-secondary/20 rounded-lg text-text focus:border-primary min-h-touch outline-none"
            aria-label="Urutkan dokumen"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
          </select>
        </div>
      )}

      {documents.length === 0 ? (
        <Card className="text-center py-16 max-w-2xl mx-auto shadow-sm">
          <BookOpen className="w-16 h-16 mx-auto text-primary/20 mb-4" aria-hidden="true" />
          <h3 className="text-xl font-semibold mb-2 text-text">Belum ada dokumen</h3>
          <p className="text-text/60 mb-8 leading-relaxed">
            Mulai dengan mengupload foto buku atau dokumen pertama Anda
          </p>
          <Link href="/upload">
            <button className="px-6 py-3 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition min-h-touch">
              Mulai Membaca
            </button>
          </Link>
        </Card>
      ) : filteredAndSortedDocs.length === 0 ? (
        <div className="text-center py-12 text-text/60">
          Tidak ada dokumen yang sesuai dengan pencarian Anda.
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          <HistoryList documents={filteredAndSortedDocs} onDelete={handleDelete} />
        </div>
      )}
    </div>
  )
}