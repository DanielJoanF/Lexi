// src/app/rahasia-admin-lexi/layout.jsx
export const metadata = {
  title: 'Lexi Admin Panel',
  description: 'Panel Kontrol Internal Lexi',
}

export default function AdminLayout({ children }) {
  return (
    <div className="admin-theme min-h-screen bg-[#0f172a] text-[#f8fafc]">
      {/* Layout ini memaksa background gelap pekat khas dashboard server */}
      {children}
    </div>
  )
}