// src/app/history/page.jsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import HistoryList from '../../components/dashboard/HistoryList'
import Card from '../../components/common/Card'
import { BookOpen, Trash2 } from 'lucide-react'

export default function HistoryPage() {
  const [documents, setDocuments] = useState([])

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = () => {
    const docs = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
    setDocuments(docs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
  }

  const handleDelete = (id) => {
    const updated = documents.filter(doc => doc.id !== id)
    localStorage.setItem('sibaca_temp_doc', JSON.stringify(updated))
    setDocuments(updated)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-textDark mb-3">
          Riwayat Bacaan
        </h1>
        <p className="text-textDark/70 text-lg">
          Dokumen yang sudah pernah Anda baca
        </p>
      </div>

      {documents.length === 0 ? (
        <Card className="text-center py-16">
          <BookOpen className="w-16 h-16 mx-auto text-primary/40 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Belum ada dokumen</h3>
          <p className="text-textDark/60 mb-6">
            Mulai dengan mengupload foto buku atau dokumen pertama Anda
          </p>
          <Link href="/upload">
            <button className="px-6 py-2 bg-primary text-white rounded-xl hover:bg-primary/90">
              Upload Sekarang
            </button>
          </Link>
        </Card>
      ) : (
        <HistoryList 
          documents={documents} 
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}