// src/components/admin/FileFormatChart.jsx
'use client'

import { PieChart as PieChartIcon } from 'lucide-react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { name, value, payload: data } = payload[0]
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
        <p className="text-sm font-medium text-[#2D3142]">{name}</p>
      </div>
      <p className="text-xs text-gray-400 mt-1">{value} dokumen ({data.percentage}%)</p>
    </div>
  )
}

export default function FileFormatChart({ data = null, loading = false }) {
  const formats = data?.formats || []
  const total = data?.total || 0

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
          <PieChartIcon className="w-5 h-5 text-purple-500" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[#2D3142]">Format Berkas</h3>
          <p className="text-xs text-gray-400">Proporsi format yang diupload</p>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse flex flex-col items-center gap-4 py-4">
          <div className="w-40 h-40 bg-gray-100 rounded-full" />
          <div className="flex gap-4">
            <div className="w-16 h-4 bg-gray-100 rounded" />
            <div className="w-16 h-4 bg-gray-100 rounded" />
            <div className="w-16 h-4 bg-gray-100 rounded" />
          </div>
        </div>
      ) : (
        <>
          {/* Donut Chart */}
          <div className="relative w-full h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={formats}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {formats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-2xl font-bold text-[#2D3142]">{total}</p>
              <p className="text-xs text-gray-400">Total</p>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 pt-4 border-t border-gray-100">
            {formats.map(item => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-gray-600 font-medium">{item.name}</span>
                <span className="text-gray-400">({item.percentage}%)</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
