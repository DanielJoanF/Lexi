// src/components/dashboard/HistoryCard.jsx
'use client'

import Link from 'next/link'
import { Calendar, FileText, Trash2, Eye } from 'lucide-react'
import Card from '@/components/common/Card'

export default function HistoryCard({ document, onDelete }) {
  const date = new Date(document.createdAt)
  const formattedDate = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const previewText = document.simplifiedText || document.originalText
  const preview = previewText?.substring(0, 120) + (previewText?.length > 120 ? '...' : '')

  return (
    <Card className="group hover:shadow-medium transition-all">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2 text-textDark/50 text-sm">
            <Calendar className="w-4 h-4" />
            <span>{formattedDate}</span>
          </div>
          <button
            onClick={() => onDelete(document.id)}
            className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 transition"
            aria-label="Hapus"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-textDark/80 text-sm line-clamp-3 leading-relaxed">
            {preview || 'Teks belum diproses'}
          </p>
        </div>

        <div className="flex justify-end">
          <Link
            href={`/reader/${document.id}`}
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium"
          >
            <Eye className="w-4 h-4" />
            Baca Lagi
          </Link>
        </div>
      </div>
    </Card>
  )
}