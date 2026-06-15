// src/app/admin/pengguna/page.jsx
'use client'

import { useState } from 'react'
import { Users, Search, Mail, Calendar, Eye, Shield, Trash2, ArrowUpDown } from 'lucide-react'
import Badge from '@/components/admin/Badge'
import { useToast } from '@/components/admin/Toast'

// Mock Data for User Management
const INITIAL_USERS = [
  { id: 'usr_001', name: 'Andi Pratama', email: 'andi.pratama@gmail.com', role: 'Premium', joinDate: '2026-01-15', docsCount: 28, status: 'Aktif' },
  { id: 'usr_002', name: 'Siti Rahayu', email: 'siti.rahayu@yahoo.com', role: 'Gratis', joinDate: '2026-02-10', docsCount: 12, status: 'Aktif' },
  { id: 'usr_003', name: 'Budi Santoso', email: 'budi.santoso@outlook.com', role: 'Premium', joinDate: '2025-11-05', docsCount: 45, status: 'Aktif' },
  { id: 'usr_004', name: 'Dewi Lestari', email: 'dewi.lestari@gmail.com', role: 'Gratis', joinDate: '2026-03-01', docsCount: 5, status: 'Aktif' },
  { id: 'usr_005', name: 'Rizky Maulana', email: 'rizky.mau@gmail.com', role: 'Premium', joinDate: '2026-04-12', docsCount: 19, status: 'Aktif' },
  { id: 'usr_006', name: 'Eka Wijaya', email: 'eka.wijaya@gmail.com', role: 'Gratis', joinDate: '2026-05-20', docsCount: 2, status: 'Nonaktif' },
  { id: 'usr_007', name: 'Fitriani Lestari', email: 'fitri.les@gmail.com', role: 'Premium', joinDate: '2026-01-22', docsCount: 34, status: 'Aktif' },
]

export default function AdminPenggunaPage() {
  const { addToast } = useToast()
  const [users, setUsers] = useState(INITIAL_USERS)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortDir, setSortDir] = useState('desc')

  // Filter & Search Logic
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) || 
                          user.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === '' || user.role === roleFilter
    const matchesStatus = statusFilter === '' || user.status === statusFilter
    return matchesSearch && matchesRole && matchesStatus
  })

  // Sort Logic (by joinDate)
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const dateA = new Date(a.joinDate).getTime()
    const dateB = new Date(b.joinDate).getTime()
    return sortDir === 'desc' ? dateB - dateA : dateA - dateB
  })

  const handleToggleStatus = (id) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
        addToast(`Status ${u.name} diubah menjadi ${nextStatus}`, 'info')
        return { ...u, status: nextStatus }
      }
      return u
    }))
  }

  const handleDeleteUser = (id, name) => {
    if (confirm(`Apakah Anda yakin ingin menghapus pengguna "${name}"?`)) {
      setUsers(prev => prev.filter(u => u.id !== id))
      addToast(`Pengguna "${name}" berhasil dihapus`, 'success')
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
          <Users className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#2D3142]">Manajemen Pengguna</h2>
          <p className="text-sm text-gray-500">Kelola peran, akses, dan informasi pengguna SiBaca</p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Search & Filters */}
        <div className="px-6 py-5 border-b border-gray-100 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama atau email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30 focus:border-[#4F8EF7] transition-all"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30 transition-all cursor-pointer"
            >
              <option value="">Semua Peran</option>
              <option value="Premium">Premium</option>
              <option value="Gratis">Gratis</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30 transition-all cursor-pointer"
            >
              <option value="">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>

            {/* Sort */}
            <button
              onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <ArrowUpDown className="w-4 h-4" />
              <span>{sortDir === 'desc' ? 'Terbaru' : 'Terlama'}</span>
            </button>
          </div>
        </div>

        {/* Users Table */}
        {sortedUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Tidak ada pengguna ditemukan</p>
            <p className="text-xs text-gray-400">Ubah filter atau pencarian Anda</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Peran</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Bergabung</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dokumen</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sortedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-[#4F8EF7] font-semibold text-sm">
                          {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#2D3142]">{user.name}</p>
                          <p className="text-[10px] text-gray-400">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        <span>{user.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        user.role === 'Premium' 
                          ? 'bg-amber-50 text-amber-600 border-amber-200' 
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>{formatDate(user.joinDate)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-700">
                      {user.docsCount}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleStatus(user.id)}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border cursor-pointer hover:opacity-80 transition-opacity ${
                          user.status === 'Aktif'
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                            : 'bg-red-50 text-red-600 border-red-200'
                        }`}
                      >
                        {user.status}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleStatus(user.id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-amber-500 hover:bg-amber-50 transition-colors"
                          title="Ubah Status"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id, user.name)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Hapus Pengguna"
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
      </div>
    </div>
  )
}
