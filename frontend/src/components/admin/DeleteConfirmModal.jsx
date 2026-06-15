// src/components/admin/DeleteConfirmModal.jsx
'use client'

import { AlertTriangle } from 'lucide-react'

export default function DeleteConfirmModal({ docTitle, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onCancel}>
      <div
        className="bg-white rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex flex-col items-center pt-8 pb-4 px-6">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-[#2D3142] mb-2">Hapus Dokumen?</h3>
          <p className="text-sm text-gray-500 text-center leading-relaxed">
            Apakah Anda yakin ingin menghapus dokumen{' '}
            <span className="font-semibold text-[#2D3142]">&quot;{docTitle}&quot;</span>?
            Tindakan ini tidak bisa dibatalkan.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 p-6 pt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors shadow-sm"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  )
}
