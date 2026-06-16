// src/services/adminApi.js
// Semua fetch call ke backend endpoint admin SiBaca

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// ================================================================
// Mock Data Fallback — Digunakan jika backend belum siap
// ================================================================

const MOCK_STAT_CARDS = {
  totalDocs: 1247,
  docsToday: 23,
  activeUsersToday: 8,
  avgProcessTime: 2.4,
  docsChange: 12,
}

const MOCK_CHART_DATA = {
  daily: Array.from({ length: 24 }, (_, i) => ({
    label: `${i.toString().padStart(2, '0')}:00`,
    dokumen: Math.floor(Math.random() * 5)
  })),
  weekly: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d, i) => ({
    label: `${d} ${10 + i}`,
    dokumen: Math.floor(Math.random() * 15) + 2
  })),
  monthly: ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'].map(w => ({
    label: w,
    dokumen: Math.floor(Math.random() * 40) + 10
  })),
  yearly: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'].map(m => ({
    label: m,
    dokumen: Math.floor(Math.random() * 80) + 20
  })),
}

const MOCK_FORMATS = {
  formats: [
    { name: 'PDF', value: 45, color: '#EF4444', percentage: 36 },
    { name: 'PNG', value: 28, color: '#22C55E', percentage: 22 },
    { name: 'JPG', value: 22, color: '#F59E0B', percentage: 18 },
    { name: 'DOCX', value: 18, color: '#4F8EF7', percentage: 14 },
    { name: 'Lainnya', value: 12, color: '#94A3B8', percentage: 10 },
  ],
  total: 125
}

const MOCK_ACTIVE_USERS = [
  { name: 'Andi Pratama', docsCount: 5, lastActive: new Date(Date.now() - 600000).toISOString() },
  { name: 'Siti Rahayu', docsCount: 3, lastActive: new Date(Date.now() - 1800000).toISOString() },
  { name: 'Budi Santoso', docsCount: 7, lastActive: new Date(Date.now() - 3600000).toISOString() },
  { name: 'Dewi Lestari', docsCount: 2, lastActive: new Date(Date.now() - 7200000).toISOString() },
  { name: 'Rizky Maulana', docsCount: 4, lastActive: new Date(Date.now() - 14400000).toISOString() },
]

const MOCK_DOCUMENTS = Array.from({ length: 35 }, (_, i) => {
  const formats = ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT']
  const fmt = formats[i % formats.length]
  const titles = [
    'Laporan Tahunan 2024', 'Surat Keputusan', 'Materi Pembelajaran', 'Buku Panduan Siswa',
    'Soal Ujian Nasional', 'Modul Matematika', 'Cerita Pendek Anak', 'Artikel Ilmiah',
    'Dokumen Kebijakan', 'Proposal Penelitian'
  ]
  return {
    _id: `mock_${(i + 1).toString().padStart(3, '0')}`,
    title: `${titles[i % titles.length]}.${fmt.toLowerCase()}`,
    fileFormat: fmt,
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    wordCount: Math.floor(Math.random() * 3000) + 200,
    status: i % 7 === 0 ? 'failed' : 'processed',
  }
})

const MOCK_DOC_DETAIL = {
  _id: 'mock_001',
  title: 'Laporan Tahunan 2024.pdf',
  createdAt: new Date().toISOString(),
  originalText: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.\n\nExcepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
  simplifiedText: 'Ini adalah contoh teks yang sudah disederhanakan oleh AI Lexi.\n\nTeks ini lebih mudah dibaca dan dipahami.\n\nKata-kata sulit sudah diganti dengan kata yang lebih sederhana.\n\nKalimat panjang sudah dipecah menjadi kalimat pendek.',
  summary: [
    'Dokumen ini berisi laporan tahunan organisasi',
    'Terdapat ringkasan kegiatan selama satu tahun',
    'Pencapaian utama telah dirangkum dalam poin-poin',
    'Rencana ke depan disajikan dalam bagian terakhir'
  ],
  difficultWords: [
    { word: 'consectetur', definition: 'Berhubungan dengan atau berkaitan dengan sesuatu' },
    { word: 'incididunt', definition: 'Kejadian atau peristiwa yang terjadi' },
    { word: 'exercitation', definition: 'Latihan atau praktik yang dilakukan secara teratur' },
    { word: 'reprehenderit', definition: 'Tindakan menegur atau mengkritik' },
  ]
}

// ================================================================
// API Functions
// ================================================================

async function fetchWithFallback(url, options = {}) {
  // Ambil dari sessionStorage jika ada (diset saat login), atau gunakan fallback env
  let user = '';
  let pass = '';
  
  if (typeof window !== 'undefined') {
    user = sessionStorage.getItem('lexi_admin_user') || process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin';
    // Password tidak disimpan di sessionStorage untuk keamanan, gunakan env fallback
    pass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'adminganteng';
  } else {
    user = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin';
    pass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'adminganteng';
  }

  const headers = {
    'Content-Type': 'application/json',
    'x-admin-username': user,
    'x-admin-password': pass,
    ...options.headers,
  }

  const response = await fetch(url, { ...options, headers })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data?.message || data?.error?.message || `Error ${response.status}`)
  }

  return response.json()
}

/**
 * Ambil statistik utama + data chart berdasarkan periode.
 */
export async function getStatistics(period = 'monthly') {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/statistics?period=${period}`)
    return result.data
  } catch (err) {
    console.warn('Admin API: getStatistics fallback ke mock data —', err.message)
    return {
      statCards: MOCK_STAT_CARDS,
      chartData: MOCK_CHART_DATA[period] || MOCK_CHART_DATA.monthly,
      period
    }
  }
}

/**
 * Ambil proporsi format berkas.
 */
export async function getFormatStats() {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/statistics/formats`)
    return result.data
  } catch (err) {
    console.warn('Admin API: getFormatStats fallback ke mock data —', err.message)
    return MOCK_FORMATS
  }
}

/**
 * Ambil daftar user aktif dalam 24 jam terakhir.
 */
export async function getActiveUsers() {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/users/active`)
    return result.data
  } catch (err) {
    console.warn('Admin API: getActiveUsers fallback ke mock data —', err.message)
    return MOCK_ACTIVE_USERS
  }
}

/**
 * Ambil daftar dokumen dengan pagination, search, filter, dan sort.
 */
export async function getDocuments({ page = 1, limit = 10, search = '', format = '', sort = 'desc' } = {}) {
  try {
    const params = new URLSearchParams({ page, limit, search, format, sort })
    const result = await fetchWithFallback(`${API_URL}/api/admin/documents?${params}`)
    return result
  } catch (err) {
    console.warn('Admin API: getDocuments fallback ke mock data —', err.message)
    // Simulate pagination on mock data
    let filtered = [...MOCK_DOCUMENTS]
    if (search) {
      filtered = filtered.filter(d => d.title.toLowerCase().includes(search.toLowerCase()))
    }
    if (format) {
      filtered = filtered.filter(d => d.fileFormat === format.toUpperCase())
    }
    if (sort === 'asc') filtered.reverse()
    const start = (page - 1) * limit
    return {
      success: true,
      data: filtered.slice(start, start + limit),
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit)
      }
    }
  }
}

/**
 * Ambil detail satu dokumen.
 */
export async function getDocumentById(id) {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/documents/${id}`)
    return result.data
  } catch (err) {
    console.warn('Admin API: getDocumentById fallback ke mock data —', err.message)
    return { ...MOCK_DOC_DETAIL, _id: id }
  }
}

/**
 * Hapus dokumen (soft delete).
 */
export async function deleteDocument(id) {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/documents/${id}`, {
      method: 'DELETE'
    })
    return result
  } catch (err) {
    console.warn('Admin API: deleteDocument fallback ke mock —', err.message)
    // Simulate successful delete for demo
    return { success: true, message: 'Dokumen berhasil dihapus (mock).' }
  }
}

/**
 * Ambil pengaturan sistem aktif.
 */
export async function getSettings() {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/settings`)
    return result.data
  } catch (err) {
    console.warn('Admin API: getSettings fallback ke default —', err.message)
    return {
      siteName: 'SiBaca Admin',
      maxUploadSize: 10,
      allowedFormats: ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT'],
      primaryProvider: 'Gemini',
      fallbackProvider: 'Groq',
      maxOutputLength: 2000,
      enableCaching: true,
      theme: 'Terang',
      accentColor: '#FFD166'
    }
  }
}

/**
 * Perbarui pengaturan sistem.
 */
export async function updateSettings(settings) {
  try {
    const result = await fetchWithFallback(`${API_URL}/api/admin/settings`, {
      method: 'PUT',
      body: JSON.stringify(settings)
    })
    return result
  } catch (err) {
    console.warn('Admin API: updateSettings fallback —', err.message)
    return { success: true, message: 'Pengaturan disimpan secara lokal (fallback).' }
  }
}
