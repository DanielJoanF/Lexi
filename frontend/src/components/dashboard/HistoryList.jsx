// src/components/dashboard/HistoryList.jsx
'use client'

import HistoryCard from './HistoryCard'

export default function HistoryList({ documents, onDelete }) {
  if (documents.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-text/60">Belum ada dokumen yang diproses</p>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {documents.map(doc => (
        <HistoryCard key={doc.id} document={doc} onDelete={onDelete} />
      ))}
    </div>
  )
}