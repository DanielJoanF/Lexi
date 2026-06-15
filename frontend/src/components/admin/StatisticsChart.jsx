// src/components/admin/StatisticsChart.jsx
'use client'

import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'

const periods = [
  { id: 'daily', label: 'Harian' },
  { id: 'weekly', label: 'Mingguan' },
  { id: 'monthly', label: 'Bulanan' },
  { id: 'yearly', label: 'Tahunan' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-sm font-bold text-[#2D3142]">
        {payload[0].value} <span className="text-xs font-normal text-gray-400">dokumen</span>
      </p>
    </div>
  )
}

export default function StatisticsChart({ data = [], period = 'monthly', onPeriodChange, loading = false }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-[#4F8EF7]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#2D3142]">Statistik Dokumen</h3>
            <p className="text-xs text-gray-400">Jumlah dokumen yang diproses</p>
          </div>
        </div>

        {/* Period Toggle */}
        <div className="flex bg-gray-100 rounded-xl p-1">
          {periods.map(p => (
            <button
              key={p.id}
              onClick={() => onPeriodChange?.(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                period === p.id
                  ? 'bg-white text-[#4F8EF7] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="w-full h-[280px]">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-pulse flex flex-col items-center gap-3">
              <div className="w-48 h-32 bg-gray-100 rounded-xl" />
              <div className="w-32 h-4 bg-gray-100 rounded" />
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="colorDokumen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F8EF7" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4F8EF7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis
                dataKey="label"
                stroke="#94A3B8"
                tick={{ fontSize: 11 }}
                axisLine={{ stroke: '#E2E8F0' }}
              />
              <YAxis
                stroke="#94A3B8"
                tick={{ fontSize: 11 }}
                axisLine={{ stroke: '#E2E8F0' }}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="dokumen"
                stroke="#4F8EF7"
                strokeWidth={2.5}
                fill="url(#colorDokumen)"
                dot={{ r: 4, fill: '#4F8EF7', stroke: '#fff', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#4F8EF7', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
