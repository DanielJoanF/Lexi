// src/components/admin/DocumentTable.jsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Filter, ArrowUpDown, Eye, Trash2, FileText, ChevronLeft, ChevronRight } from 'lucide-react'
import Badge from './Badge'
import SkeletonTable from './SkeletonTable'
import DocumentDetailModal from './DocumentDetailModal'
import DeleteConfirmModal from './DeleteConfirmModal'
import { getDocuments, getDocumentById, deleteDocument } from '@/services/adminApi'
import { useToast } from './Toast'

const FORMAT_OPTIONS = ['', 'PDF', 'PNG', 'JPG', 'DOCX']

export default function DocumentTable() {
  const { addToast } = useToast()

  // State
  const [docs, setDocs] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [search, setSearch] = useState('')
  const [formatFilter, setFormatFilter] = useState('')
  const [sortDir, setSortDir] = useState('desc')
  const [loading, setLoading] = useState(true)

  // Modal state
  const [detailDoc, setDetailDoc] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  // Fetch documents
  const fetchDocs = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const result = await getDocuments({
        page,
        limit: 10,
        search,
        format: formatFilter,
        sort: sortDir,
      })
      setDocs(result.data || [])
      setPagination(result.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 })
    } catch (err) {
      addToast('Gagal memuat dokumen: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [search, formatFilter, sortDir, addToast])

  useEffect(() => {
    const timer = setTimeout(() => fetchDocs(1), 300)
    return () => clearTimeout(timer)
  }, [fetchDocs])

  // Handle Read
  const handleRead = async (doc) => {
    setDetailLoading(true)
    setShowDetail(true)
    try {
      const detail = await getDocumentById(doc._id)
      setDetailDoc(detail)
    } catch (err) {
      addToast('Gagal memuat detail dokumen', 'error')
      setShowDetail(false)
    } finally {
      setDetailLoading(false)
    }
  }

  // Handle Delete
  const handleDelete = (doc) => {
    setDeleteTarget(doc)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteDocument(deleteTarget._id)
      addToast(`"${deleteTarget.title}" berhasil dihapus`, 'success')
      setShowDeleteConfirm(false)
      setDeleteTarget(null)
      fetchDocs(pagination.page)
    } catch (err) {
      addToast('Gagal menghapus dokumen', 'error')
    }
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header + Filters */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#2D3142]">Riwayat Dokumen</h3>
              <p className="text-xs text-gray-400">{pagination.total} dokumen total</p>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari judul dokumen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30 focus:border-[#4F8EF7] transition-all"
            />
          </div>

          {/* Format Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              className="pl-10 pr-8 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] appearance-none focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30 focus:border-[#4F8EF7] transition-all cursor-pointer"
            >
              <option value="">Semua Format</option>
              {FORMAT_OPTIONS.filter(Boolean).map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {/* Sort Toggle */}
          <button
            onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <ArrowUpDown className="w-4 h-4" />
            <span>{sortDir === 'desc' ? 'Terbaru' : 'Terlama'}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={5} />
      ) : docs.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-16 px-6">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-sm font-medium text-gray-500 mb-1">Tidak ada dokumen ditemukan</p>
          <p className="text-xs text-gray-400">Coba ubah kata pencarian atau filter format</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">No</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Judul Dokumen</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Format</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Upload</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kata</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {docs.map((doc, idx) => (
                <tr key={doc._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-400 font-medium">
                    {(pagination.page - 1) * pagination.limit + idx + 1}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-[#2D3142] truncate max-w-[220px]">{doc.title}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={doc.fileFormat}>{doc.fileFormat}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(doc.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {doc.wordCount?.toLocaleString('id-ID') || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={doc.status}>
                      {doc.status === 'processed' ? 'Diproses' : 'Gagal'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleRead(doc)}
                        className="p-2 rounded-lg text-gray-400 hover:text-[#4F8EF7] hover:bg-blue-50 transition-colors"
                        title="Baca detail"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Menampilkan {(pagination.page - 1) * pagination.limit + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => fetchDocs(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
              const pageNum = i + 1
              return (
                <button
                  key={pageNum}
                  onClick={() => fetchDocs(pageNum)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    pagination.page === pageNum
                      ? 'bg-[#4F8EF7] text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {pageNum}
                </button>
              )
            })}
            <button
              onClick={() => fetchDocs(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showDetail && (
        <DocumentDetailModal
          doc={detailDoc}
          loading={detailLoading}
          onClose={() => { setShowDetail(false); setDetailDoc(null) }}
        />
      )}

      {showDeleteConfirm && (
        <DeleteConfirmModal
          docTitle={deleteTarget?.title || ''}
          onConfirm={confirmDelete}
          onCancel={() => { setShowDeleteConfirm(false); setDeleteTarget(null) }}
        />
      )}
    </div>
  )
}
