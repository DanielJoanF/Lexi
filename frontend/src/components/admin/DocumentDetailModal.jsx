// src/components/admin/DocumentDetailModal.jsx
'use client'

import { useState } from 'react'
import { X, FileText, Calendar, Type, BookOpen, HelpCircle } from 'lucide-react'

const TABS = [
  { id: 'original', label: 'Teks Original', icon: FileText },
  { id: 'simple', label: 'Teks Sederhana', icon: Type },
  { id: 'summary', label: 'Ringkasan', icon: BookOpen },
  { id: 'words', label: 'Kata Sulit', icon: HelpCircle },
]

export default function DocumentDetailModal({ doc, loading = false, onClose }) {
  const [activeTab, setActiveTab] = useState('original')

  // Format file dari title
  const getFormat = (title) => {
    const ext = (title || '').split('.').pop()?.toUpperCase()
    return ['PDF', 'PNG', 'JPG', 'JPEG', 'DOCX'].includes(ext) ? ext : 'TXT'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4F8EF7] to-[#6366F1] px-6 py-5 flex items-start justify-between">
          <div className="text-white">
            {loading ? (
              <div className="animate-pulse">
                <div className="w-48 h-5 bg-white/30 rounded mb-2" />
                <div className="w-32 h-4 bg-white/20 rounded" />
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold truncate max-w-md">{doc?.title || 'Dokumen'}</h2>
                <div className="flex items-center gap-4 mt-2 text-white/80 text-xs">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {doc?.createdAt ? new Date(doc.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    }) : '-'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-xs font-medium">
                    {getFormat(doc?.title)}
                  </span>
                </div>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/20 text-white transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 bg-gray-50/50">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-[#4F8EF7] text-[#4F8EF7]'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="animate-pulse space-y-3">
              <div className="w-full h-4 bg-gray-100 rounded" />
              <div className="w-3/4 h-4 bg-gray-100 rounded" />
              <div className="w-5/6 h-4 bg-gray-100 rounded" />
              <div className="w-2/3 h-4 bg-gray-100 rounded" />
              <div className="w-full h-4 bg-gray-100 rounded" />
            </div>
          ) : (
            <>
              {/* Tab 1 — Teks Original */}
              {activeTab === 'original' && (
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                  <pre className="text-sm text-[#2D3142] whitespace-pre-wrap font-mono leading-relaxed">
                    {doc?.originalText || 'Tidak ada teks original.'}
                  </pre>
                </div>
              )}

              {/* Tab 2 — Teks Sederhana */}
              {activeTab === 'simple' && (
                <div className="bg-blue-50/50 rounded-xl p-5 border border-blue-100">
                  <p className="text-sm text-[#2D3142] whitespace-pre-wrap leading-relaxed">
                    {doc?.simplifiedText || 'Belum ada teks yang disederhanakan.'}
                  </p>
                </div>
              )}

              {/* Tab 3 — Ringkasan */}
              {activeTab === 'summary' && (
                <div>
                  {doc?.summary?.length > 0 ? (
                    <ul className="space-y-3">
                      {doc.summary.map((point, idx) => (
                        <li key={idx} className="flex gap-3 items-start">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#4F8EF7] text-white text-xs font-bold flex items-center justify-center mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-sm text-[#2D3142] leading-relaxed">{point}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-8">Belum ada ringkasan tersedia.</p>
                  )}
                </div>
              )}

              {/* Tab 4 — Kata Sulit */}
              {activeTab === 'words' && (
                <div>
                  {doc?.difficultWords?.length > 0 ? (
                    <div className="rounded-xl border border-gray-100 overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-100">
                            <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Kata</th>
                            <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Definisi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {doc.difficultWords.map((item, idx) => (
                            <tr key={idx} className="hover:bg-gray-50/50">
                              <td className="px-5 py-3 text-sm font-semibold text-[#4F8EF7]">{item.word}</td>
                              <td className="px-5 py-3 text-sm text-gray-600">{item.definition}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-8">Tidak ada kata sulit terdeteksi.</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
