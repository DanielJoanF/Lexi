// src/hooks/useAdminStats.js
'use client'

import { useState, useEffect, useCallback } from 'react'
import { getStatistics, getFormatStats, getActiveUsers } from '@/services/adminApi'

/**
 * Custom hook untuk mengambil semua data statistik admin dashboard secara paralel.
 * @param {string} initialPeriod - Periode awal chart (daily|weekly|monthly|yearly)
 */
export function useAdminStats(initialPeriod = 'monthly') {
  const [stats, setStats] = useState(null)
  const [chartData, setChartData] = useState([])
  const [period, setPeriod] = useState(initialPeriod)
  const [formatData, setFormatData] = useState(null)
  const [activeUsers, setActiveUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(async (currentPeriod) => {
    setLoading(true)
    setError(null)
    try {
      const [statsResult, formatResult, usersResult] = await Promise.all([
        getStatistics(currentPeriod),
        getFormatStats(),
        getActiveUsers(),
      ])

      setStats(statsResult.statCards)
      setChartData(statsResult.chartData)
      setFormatData(formatResult)
      setActiveUsers(usersResult)
    } catch (err) {
      console.error('useAdminStats error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch saat mount dan saat period berubah
  useEffect(() => {
    fetchAll(period)
  }, [period, fetchAll])

  const changePeriod = useCallback(async (newPeriod) => {
    setPeriod(newPeriod)
    // Chart data di-fetch ulang via useEffect
  }, [])

  const refetch = useCallback(() => {
    fetchAll(period)
  }, [period, fetchAll])

  return {
    stats,
    chartData,
    period,
    formatData,
    activeUsers,
    loading,
    error,
    changePeriod,
    refetch,
  }
}
