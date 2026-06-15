// src/app/admin/dashboard/page.jsx
'use client'

import { FileText, CalendarDays, Users, Timer } from 'lucide-react'
import { useAdminStats } from '@/hooks/useAdminStats'
import StatCard from '@/components/admin/StatCard'
import StatisticsChart from '@/components/admin/StatisticsChart'
import FileFormatChart from '@/components/admin/FileFormatChart'
import ActiveUsersCard from '@/components/admin/ActiveUsersCard'
import DocumentTable from '@/components/admin/DocumentTable'

export default function DashboardPage() {
  const {
    stats,
    chartData,
    period,
    formatData,
    activeUsers,
    loading,
    changePeriod,
  } = useAdminStats('monthly')

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="Total Dokumen Diproses"
          value={stats?.totalDocs ?? 0}
          change={stats?.docsChange ?? 0}
          iconColor="bg-blue-50 text-[#4F8EF7]"
          loading={loading}
        />
        <StatCard
          icon={CalendarDays}
          label="Dokumen Hari Ini"
          value={stats?.docsToday ?? 0}
          change={stats?.docsChange ?? 0}
          iconColor="bg-emerald-50 text-emerald-500"
          loading={loading}
        />
        <StatCard
          icon={Users}
          label="User Aktif Hari Ini"
          value={stats?.activeUsersToday ?? 0}
          change={null}
          iconColor="bg-purple-50 text-purple-500"
          loading={loading}
        />
        <StatCard
          icon={Timer}
          label="Rata-rata Waktu Proses"
          value={stats?.avgProcessTime ?? 0}
          suffix="detik"
          change={null}
          iconColor="bg-amber-50 text-amber-500"
          loading={loading}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <StatisticsChart
            data={chartData}
            period={period}
            onPeriodChange={changePeriod}
            loading={loading}
          />
        </div>
        <div>
          <FileFormatChart data={formatData} loading={loading} />
        </div>
      </div>

      {/* Active Users + Document Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 lg:order-2">
          <ActiveUsersCard users={activeUsers} loading={loading} />
        </div>
        <div className="lg:col-span-2 lg:order-1">
          <DocumentTable />
        </div>
      </div>
    </div>
  )
}
