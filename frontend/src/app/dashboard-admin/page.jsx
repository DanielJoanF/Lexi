'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, RefreshCw, Clock, FileBarChart, TrendingUp, User, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts'

export default function DashboardAnalitikAdmin() {
  const [memuat, setMemuat] = useState(true)
  const [kesalahan, setKesalahan] = useState(null)
  
  // State Dinamis yang akan diisi dari Database Backend
  const [statistikWaktu, setStatistikWaktu] = useState({ hariIni: 0, mingguIni: 0, bulanIni: 0, tahunIni: 0 })
  const [dataBulanan, setDataBulanan] = useState([])
  const [dataPaiBerkas, setDataPaiBerkas] = useState([])
  const [logAktivitas, setLogAktivitas] = useState([])

  // Fungsi untuk mengambil data dari API Backend
  const ambilDataDariBackend = async () => {
    setMemuat(true)
    setKesalahan(null)
    try {
      // Sesuaikan URL endpoint ini dengan alamat API backend Express Anda
      const respon = await fetch('http://localhost:5000/api/admin/analitik', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Jika backend Anda menggunakan proteksi token JWT, buka komen di bawah ini:
          // 'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (!respon.ok) {
        throw new Error('Gagal memuat data dari database server.')
      }

      const dataRiil = await respon.json()
      
      // Memasukkan data database ke dalam state komponen
      setStatistikWaktu(dataRiil.statistikWaktu)
      setDataBulanan(dataRiil.dataBulanan)
      setDataPaiBerkas(dataRiil.dataPaiBerkas)
      setLogAktivitas(dataRiil.logAktivitas)

    } catch (err) {
      console.error('Koneksi API bermasalah:', err)
      setKesalahan(err.message)
    } finally {
      setMemuat(false)
    }
  }

  // Menjalankan fungsi fetch saat halaman pertama kali dibuka
  useEffect(() => {
    ambilDataDariBackend()
  }, [])

  return (
    <div className="p-6 max-w-7xl mx-auto font-sans text-slate-200">
      
      {/* HEADER UTAMA */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
          <h1 className="text-base font-bold text-slate-300 font-mono">PANEL_VISUALISASI_METRIK_LEXI</h1>
        </div>
        <Link href="/" className="text-xs text-slate-400 hover:text-slate-200 bg-slate-900 px-3 py-1.5 rounded border border-slate-800 flex items-center gap-2 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Keluar Panel
        </Link>
      </div>

      {/* NOTIFIKASI JIKA KONEKSI DATABASE BACKEND GAGAL */}
      {kesalahan && (
        <div className="mb-6 p-4 bg-red-950/20 border border-red-900/40 rounded-lg flex items-center gap-3 text-red-400 text-xs font-mono">
          <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <div>
            <span className="font-bold">KESALAHAN_SISTEM:</span> {kesalahan}. Pastikan service backend Anda berjalan dan IP Whitelist database sudah diatur.
          </div>
        </div>
      )}

      {/* RINGKASAN TEKS STATISTIK (DINAMIS) */}
      <h2 className="text-xs font-mono uppercase text-slate-500 mb-3 flex items-center gap-2">
        <TrendingUp className="w-3.5 h-3.5" /> Ikhtisar Ringkasan Aktivitas Pengguna
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Hari Ini</p>
          <h3 className="text-xl font-bold text-slate-100 font-mono mt-1">
            {memuat ? '...' : statistikWaktu.hariIni} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Minggu Ini</p>
          <h3 className="text-xl font-bold text-slate-100 font-mono mt-1">
            {memuat ? '...' : statistikWaktu.mingguIni} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Bulan Ini</p>
          <h3 className="text-xl font-bold text-slate-100 font-mono mt-1">
            {memuat ? '...' : statistikWaktu.bulanIni} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Tahun Ini</p>
          <h3 className="text-xl font-bold text-slate-100 font-mono mt-1">
            {memuat ? '...' : statistikWaktu.tahunIni} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
        </div>
      </div>

      {/* GRID DIAGRAM DATA */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        
        {/* DIAGRAM GARIS: TREN BULANAN */}
        <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 p-4 rounded-lg">
          <h2 className="text-xs font-mono uppercase text-slate-500 mb-4 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" /> Tren Aktivitas Unggahan Bulanan
          </h2>
          <div className="w-full h-64 text-xs font-mono">
            {memuat ? (
              <div className="h-full flex items-center justify-center text-slate-500">Menghubungkan ke database...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dataBulanan} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '6px' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Line type="monotone" dataKey="unggahan" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* DIAGRAM DONAT: PROPORSI BERKAS */}
        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg flex flex-col justify-between">
          <h2 className="text-xs font-mono uppercase text-slate-500 mb-2 flex items-center gap-2">
            <FileBarChart className="w-3.5 h-3.5" /> Proporsi Format Berkas Pengguna
          </h2>
          <div className="w-full h-44 flex items-center justify-center">
            {memuat ? (
              <div className="text-slate-500">Memuat diagram...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={dataPaiBerkas} dataKey="value" nameKey="name" innerRadius={45} outerRadius={65} paddingAngle={4}>
                    {dataPaiBerkas.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#3b82f6'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '6px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-around text-[11px] font-mono mt-2 border-t border-slate-800/60 pt-3">
            {!memuat && dataPaiBerkas.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color || '#3b82f6' }} />
                <span>{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* TABEL LIVE LOG AKTIVITAS PENGGUNA TERBARU */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-lg overflow-hidden">
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xs font-semibold font-mono text-slate-300">Log Aktivitas Unggahan Pengguna Terbaru</h2>
          <button 
            onClick={ambilDataDariBackend} 
            disabled={memuat}
            className="p-1 text-slate-500 hover:text-slate-300 disabled:opacity-50 transition-colors" 
            title="Segarkan Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${memuat ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono bg-slate-900/40">
                <th className="p-3">ID Sesi</th>
                <th className="p-3">Identitas Pengguna</th>
                <th className="p-3">Aksi Fitur</th>
                <th className="p-3">Nama Berkas Berjalan</th>
                <th className="p-3">Format</th>
                <th className="p-3 text-right">Rentang Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              {memuat ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">Memetakan data riwayat aktivitas database...</td>
                </tr>
              ) : logAktivitas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">Tidak ada riwayat aktivitas ditemukan.</td>
                </tr>
              ) : (
                logAktivitas.map((log, indeks) => (
                  <tr key={log.id || indeks} className="hover:bg-slate-900/40 transition-colors">
                    <td className="p-3 text-slate-600 font-bold">{log.id}</td>
                    <td className="p-3 text-slate-400 flex items-center gap-1.5">
                      <User className="w-3 h-3 text-slate-500" /> {log.pengguna}
                    </td>
                    <td className="p-3 font-sans text-slate-300">{log.aksi}</td>
                    <td className="p-3 font-sans text-slate-400 italic max-w-xs truncate">{log.namaFile}</td>
                    <td className="p-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        log.tipeFile === 'PDF' ? 'bg-red-950/40 text-red-400 border border-red-900/30' :
                        log.tipeFile === 'DOCX' ? 'bg-blue-950/40 text-blue-400 border border-blue-900/30' :
                        'bg-amber-950/40 text-amber-400 border border-amber-900/30'
                      }`}>
                        {log.tipeFile}
                      </span>
                    </td>
                    <td className="p-3 text-right text-slate-500">{log.waktu}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}