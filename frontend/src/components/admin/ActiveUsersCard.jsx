// src/components/admin/ActiveUsersCard.jsx
'use client'

import { Users, Clock } from 'lucide-react'

function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function formatTimeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Baru saja'
  if (mins < 60) return `${mins} menit lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} jam lalu`
  return `${Math.floor(hours / 24)} hari lalu`
}

const avatarColors = [
  'from-blue-400 to-blue-600',
  'from-emerald-400 to-emerald-600',
  'from-purple-400 to-purple-600',
  'from-amber-400 to-amber-600',
  'from-rose-400 to-rose-600',
]

export default function ActiveUsersCard({ users = [], loading = false }) {
  const displayUsers = users.slice(0, 5)

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#2D3142]">User Aktif</h3>
            <p className="text-xs text-gray-400">24 jam terakhir</p>
          </div>
        </div>
        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full">
          {users.length} aktif
        </span>
      </div>

      {/* User List */}
      {loading ? (
        <div className="animate-pulse space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gray-100 rounded-full" />
              <div className="flex-1">
                <div className="w-24 h-4 bg-gray-100 rounded mb-1" />
                <div className="w-16 h-3 bg-gray-50 rounded" />
              </div>
              <div className="w-12 h-4 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      ) : displayUsers.length === 0 ? (
        <div className="text-center py-6">
          <Users className="w-10 h-10 text-gray-200 mx-auto mb-2" />
          <p className="text-sm text-gray-400">Belum ada user aktif</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayUsers.map((user, idx) => (
            <div
              key={user.name || idx}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColors[idx % avatarColors.length]} flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                {getInitials(user.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#2D3142] truncate">{user.name}</p>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(user.lastActive)}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-[#4F8EF7]">{user.docsCount}</p>
                <p className="text-[10px] text-gray-400">dokumen</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lihat Semua */}
      {users.length > 5 && (
        <button className="w-full mt-4 py-2.5 text-sm font-medium text-[#4F8EF7] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
          Lihat Semua ({users.length})
        </button>
      )}
    </div>
  )
}
