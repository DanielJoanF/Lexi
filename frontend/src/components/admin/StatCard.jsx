// src/components/admin/StatCard.jsx
'use client'

import { TrendingUp, TrendingDown } from 'lucide-react'
import SkeletonCard from './SkeletonCard'

/**
 * Kartu statistik ringkas untuk dashboard admin.
 * @param {Object} props
 * @param {React.ComponentType} props.icon - Lucide icon component
 * @param {string} props.label - Label deskripsi
 * @param {string|number} props.value - Nilai utama (angka besar)
 * @param {number} props.change - Persentase perubahan (+/-)
 * @param {string} props.iconColor - Warna background ikon (tailwind class)
 * @param {boolean} props.loading - Tampilkan skeleton jika true
 * @param {string} props.suffix - Suffix setelah value (opsional, mis. "detik")
 */
export default function StatCard({ icon: Icon, label, value, change, iconColor = 'bg-blue-50 text-blue-500', loading = false, suffix = '' }) {
  if (loading) return <SkeletonCard />

  const isPositive = change >= 0
  const changeColor = isPositive ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        {change !== undefined && change !== null && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${changeColor}`}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {isPositive ? '+' : ''}{change}%
          </div>
        )}
      </div>
      <p className="text-3xl font-bold text-gray-900">
        {typeof value === 'number' ? value.toLocaleString('id-ID') : value}
        {suffix && <span className="text-base font-normal text-gray-400 ml-1">{suffix}</span>}
      </p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  )
}
