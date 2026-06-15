// src/app/admin/pengaturan/page.jsx
'use client'

import { useState, useEffect } from 'react'
import { Settings, Shield, Cpu, Layout, HelpCircle, Save, RotateCcw } from 'lucide-react'
import { useToast } from '@/components/admin/Toast'
import { getSettings, updateSettings } from '@/services/adminApi'

export default function AdminPengaturanPage() {
  const { addToast } = useToast()
  const [loading, setLoading] = useState(true)

  // Form State
  const [general, setGeneral] = useState({
    siteName: 'SiBaca Admin',
    maxUploadSize: 10, // MB
    allowedFormats: ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT'],
  })

  const [ai, setAi] = useState({
    primaryProvider: 'Gemini',
    fallbackProvider: 'Groq',
    maxOutputLength: 2000,
    enableCaching: true,
  })

  const [appearance, setAppearance] = useState({
    theme: 'Terang',
    accentColor: '#FFD166', // SiBaca Yellow
  })

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getSettings()
        if (data) {
          setGeneral({
            siteName: data.siteName || 'SiBaca Admin',
            maxUploadSize: data.maxUploadSize || 10,
            allowedFormats: data.allowedFormats || ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT'],
          })
          setAi({
            primaryProvider: data.primaryProvider || 'Gemini',
            fallbackProvider: data.fallbackProvider || 'Groq',
            maxOutputLength: data.maxOutputLength || 2000,
            enableCaching: data.enableCaching !== undefined ? data.enableCaching : true,
          })
          setAppearance({
            theme: data.theme || 'Terang',
            accentColor: data.accentColor || '#FFD166',
          })
        }
      } catch (err) {
        addToast('Gagal memuat pengaturan dari server.', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleSave = async (section) => {
    try {
      const payload = {
        ...general,
        ...ai,
        ...appearance,
      }
      const response = await updateSettings(payload)
      if (response.success) {
        addToast(`Pengaturan ${section} berhasil disimpan!`, 'success')
      } else {
        addToast(`Gagal menyimpan pengaturan: ${response.message}`, 'error')
      }
    } catch (err) {
      addToast(`Gagal menyimpan pengaturan ${section}`, 'error')
    }
  }

  const handleReset = async (section) => {
    if (confirm(`Apakah Anda yakin ingin menyetel ulang pengaturan ${section}?`)) {
      try {
        const defaults = {
          Umum: {
            siteName: 'SiBaca Admin',
            maxUploadSize: 10,
            allowedFormats: ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT'],
          },
          AI: {
            primaryProvider: 'Gemini',
            fallbackProvider: 'Groq',
            maxOutputLength: 2000,
            enableCaching: true,
          },
          Tampilan: {
            theme: 'Terang',
            accentColor: '#FFD166',
          }
        }

        let nextGeneral = { ...general }
        let nextAi = { ...ai }
        let nextAppearance = { ...appearance }

        if (section === 'Umum') {
          nextGeneral = defaults.Umum
          setGeneral(defaults.Umum)
        } else if (section === 'AI') {
          nextAi = defaults.AI
          setAi(defaults.AI)
        } else if (section === 'Tampilan') {
          nextAppearance = defaults.Tampilan
          setAppearance(defaults.Tampilan)
        }

        const payload = {
          ...nextGeneral,
          ...nextAi,
          ...nextAppearance,
        }

        const response = await updateSettings(payload)
        if (response.success) {
          addToast(`Pengaturan ${section} berhasil disetel ulang!`, 'info')
        } else {
          addToast(`Gagal menyetel ulang: ${response.message}`, 'error')
        }
      } catch (err) {
        addToast(`Gagal menyetel ulang pengaturan ${section}`, 'error')
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center">
          <Settings className="w-6 h-6 text-purple-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#2D3142]">Pengaturan Sistem</h2>
          <p className="text-sm text-gray-500">Konfigurasi parameter sistem, integrasi AI, dan tampilan aplikasi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 1: General Settings */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Shield className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold text-[#2D3142]">Pengaturan Umum</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Nama Aplikasi</label>
              <input
                type="text"
                value={general.siteName}
                onChange={(e) => setGeneral({ ...general, siteName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Batas Ukuran Upload (MB)</label>
              <input
                type="number"
                value={general.maxUploadSize}
                onChange={(e) => setGeneral({ ...general, maxUploadSize: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Format yang Diizinkan</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {['PDF', 'PNG', 'JPG', 'DOCX', 'TXT', 'EPUB'].map(fmt => {
                  const isChecked = general.allowedFormats.includes(fmt)
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        const next = isChecked
                          ? general.allowedFormats.filter(f => f !== fmt)
                          : [...general.allowedFormats, fmt]
                        setGeneral({ ...general, allowedFormats: next })
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isChecked
                          ? 'bg-blue-50 text-[#4F8EF7] border-blue-200'
                          : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {fmt}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t border-gray-100">
            <button
              onClick={() => handleSave('Umum')}
              className="flex-grow flex items-center justify-center gap-1.5 py-2.5 bg-[#4F8EF7] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan</span>
            </button>
            <button
              onClick={() => handleReset('Umum')}
              className="px-3 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-500 rounded-xl text-xs transition-colors"
              title="Setel Ulang"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Section 2: AI Settings */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Cpu className="w-5 h-5 text-emerald-500" />
            <h3 className="text-lg font-semibold text-[#2D3142]">Integrasi AI</h3>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Provider Utama</label>
                <select
                  value={ai.primaryProvider}
                  onChange={(e) => setAi({ ...ai, primaryProvider: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30"
                >
                  <option value="Gemini">Gemini AI</option>
                  <option value="Groq">Groq (Llama)</option>
                  <option value="OpenAI">OpenAI (GPT)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Provider Fallback</label>
                <select
                  value={ai.fallbackProvider}
                  onChange={(e) => setAi({ ...ai, fallbackProvider: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30"
                >
                  <option value="Groq">Groq (Llama)</option>
                  <option value="Gemini">Gemini AI</option>
                  <option value="Disabled">Nonaktif</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Batas Output Kata (Maks)</label>
              <input
                type="number"
                value={ai.maxOutputLength}
                onChange={(e) => setAi({ ...ai, maxOutputLength: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-[#2D3142] focus:outline-none focus:ring-2 focus:ring-[#4F8EF7]/30"
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-semibold text-[#2D3142]">Aktifkan Cache Respons</p>
                <p className="text-xs text-gray-400">Menyimpan penyederhanaan yang sama untuk menghemat kuota API</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={ai.enableCaching}
                  onChange={(e) => setAi({ ...ai, enableCaching: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4F8EF7]"></div>
              </label>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t border-gray-100">
            <button
              onClick={() => handleSave('Kecerdasan Buatan (AI)')}
              className="flex-grow flex items-center justify-center gap-1.5 py-2.5 bg-[#4F8EF7] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan</span>
            </button>
            <button
              onClick={() => handleReset('AI')}
              className="px-3 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-500 rounded-xl text-xs transition-colors"
              title="Setel Ulang"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Section 3: Appearance Settings */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4 md:col-span-2">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Layout className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-[#2D3142]">Tampilan & Branding</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Tema Default Panel</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {['Terang', 'Gelap'].map(themeOpt => (
                  <button
                    key={themeOpt}
                    type="button"
                    onClick={() => setAppearance({ ...appearance, theme: themeOpt })}
                    className={`py-2 px-4 rounded-xl text-xs font-semibold border transition-all ${
                      appearance.theme === themeOpt
                        ? 'bg-amber-50 text-amber-600 border-amber-200 ring-2 ring-amber-500/20'
                        : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {themeOpt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase">Warna Aksen Navigasi</label>
              <div className="flex gap-3 mt-2">
                {[
                  { name: 'Yellow (SiBaca)', value: '#FFD166' },
                  { name: 'Blue', value: '#4F8EF7' },
                  { name: 'Emerald', value: '#10B981' },
                  { name: 'Purple', value: '#8B5CF6' },
                ].map(color => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setAppearance({ ...appearance, accentColor: color.value })}
                    className={`w-8 h-8 rounded-full border-2 transition-transform relative ${
                      appearance.accentColor === color.value ? 'scale-110 border-gray-400' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  >
                    {appearance.accentColor === color.value && (
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-800">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t border-gray-100">
            <button
              onClick={() => handleSave('Tampilan')}
              className="flex-grow flex items-center justify-center gap-1.5 py-2.5 bg-[#4F8EF7] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Perubahan</span>
            </button>
            <button
              onClick={() => handleReset('Tampilan')}
              className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-500 rounded-xl text-xs transition-colors"
            >
              Setel Ulang
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
