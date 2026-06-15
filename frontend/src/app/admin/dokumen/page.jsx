// src/app/admin/dokumen/page.jsx
'use client'

import DocumentTable from '@/components/admin/DocumentTable'
import { FileText } from 'lucide-react'

export default function AdminDokumenPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center">
          <FileText className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#2D3142]">Daftar Dokumen</h2>
          <p className="text-sm text-gray-500">Kelola dan pantau semua dokumen yang diproses oleh sistem SiBaca</p>
        </div>
      </div>

      {/* Table */}
      <DocumentTable />
    </div>
  )
}
