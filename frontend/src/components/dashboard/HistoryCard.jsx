// src/components/dashboard/HistoryCard.jsx
'use client'

import Link from 'next/link'
import { Calendar, Trash2, Eye } from 'lucide-react'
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
    <Card className="hover:shadow-medium transition-shadow border-secondary/20 h-full flex flex-col">
      <div className="p-6 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4 gap-4">
          <div className="flex items-center gap-2 text-text/60 text-sm font-medium">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>
          <button
            onClick={() => onDelete(document.id)}
            className="p-2 text-error/70 hover:text-error hover:bg-error/10 rounded-md transition min-h-touch min-w-touch flex items-center justify-center -mr-2 -mt-2"
            aria-label={`Hapus dokumen tanggal ${formattedDate}`}
          >
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        
        <div className="mb-6 flex-grow">
          <p className="text-text/80 text-base line-clamp-3 leading-relaxed">
            {preview || 'Teks belum diproses'}
          </p>
        </div>

        <div className="flex justify-end mt-auto pt-4 border-t border-secondary/10">
          <Link
            href={`/reader/${document.id}`}
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium py-2 px-4 hover:bg-primary/5 rounded-md transition min-h-touch"
            aria-label={`Baca kembali dokumen tanggal ${formattedDate}`}
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Baca Kembali</span>
          </Link>
        </div>
      </div>
    </Card>
  )
}