'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Lock, User, AlertCircle } from 'lucide-react'
import Image from 'next/image'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// Credentials admin — dibaca dari .env.local
const FALLBACK_USERNAME = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin'
const FALLBACK_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || ''

export default function AdminLoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (sessionStorage.getItem('lexi_admin_auth') === 'true') {
      router.replace('/admin/dashboard')
    }
  }, [router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      let authenticated = false

      try {
        const res = await fetch(`${API_URL}/api/admin/statistics`, {
          headers: {
            'x-admin-username': username,
            'x-admin-password': password,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(3000),
        })
        if (res.ok || res.status === 200) {
          authenticated = true
        }
      } catch {
        // Backend tidak tersedia — gunakan fallback
      }

      if (!authenticated) {
        if (username === FALLBACK_USERNAME && password === FALLBACK_PASSWORD) {
          authenticated = true
        }
      }

      if (authenticated) {
        sessionStorage.setItem('lexi_admin_auth', 'true')
        sessionStorage.setItem('lexi_admin_user', username)
        router.replace('/admin/dashboard')
      } else {
        setError('Username atau password salah. Silakan coba lagi.')
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-6 py-12">
      <div className="w-full max-w-[420px]">

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-[#E2E8F0] overflow-hidden">

          {/* Card gradient top bar */}
          <div className="h-1.5 w-full"
            style={{ background: 'linear-gradient(90deg, #4F46E5, #06B6D4)' }}
          />

          <div className="p-8 md:p-10">

            {/* Header — Logo + Judul */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-20 h-20 flex items-center justify-center flex-shrink-0">
                <Image
                  src="/images/logo1.png"
                  alt="Lexi Logo"
                  width={80}
                  height={80}
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#1E293B]">Masuk Admin</h2>
                <p className="text-[#64748B] text-sm mt-0.5">Akses panel admin Lexi</p>
              </div>
            </div>

            {/* Error alert */}
            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-600 rounded-2xl px-4 py-3 mb-6 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Username */}
              <div>
                <label htmlFor="admin-username" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
                  <input
                    id="admin-username"
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    required
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B]
                               placeholder-[#94A3B8] transition-all outline-none
                               focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="admin-password" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    required
                    autoComplete="current-password"
                    className="w-full pl-10 pr-12 py-3 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B]
                               placeholder-[#94A3B8] transition-all outline-none
                               focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(v => !v)}
                    tabIndex={-1}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#4F46E5] transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                id="admin-login-submit"
                type="submit"
                disabled={isLoading || !username || !password}
                className="w-full py-3.5 rounded-xl text-white text-sm font-semibold
                           hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.01]
                           disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:scale-100
                           transition-all duration-200 flex items-center justify-center gap-2 mt-1"
                style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)' }}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <span>Masuk ke Dashboard</span>
                )}
              </button>
            </form>

            {/* Footer note */}
            <div className="mt-7 pt-6 border-t border-[#F1F5F9] text-center">
              <p className="text-xs text-[#94A3B8] flex items-center justify-center gap-1.5">
                <Lock className="w-3 h-3" />
                Akses terbatas — hanya untuk administrator Lexi
              </p>
            </div>
          </div>
        </div>

        {/* Back to site */}
        <p className="text-center mt-5">
          <a href="/" className="text-sm text-[#64748B] hover:text-[#4F46E5] transition-colors">
            ← Kembali ke Beranda Lexi
          </a>
        </p>
      </div>
    </div>
  )
}
