// src/components/admin/Badge.jsx
// Reusable badge component untuk format berkas dan status

export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    PDF: 'bg-red-50 text-red-600 border-red-200',
    PNG: 'bg-green-50 text-green-600 border-green-200',
    JPG: 'bg-amber-50 text-amber-600 border-amber-200',
    DOCX: 'bg-blue-50 text-blue-600 border-blue-200',
    TXT: 'bg-gray-50 text-gray-600 border-gray-200',
    Lainnya: 'bg-gray-50 text-gray-600 border-gray-200',
    processed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    failed: 'bg-red-50 text-red-600 border-red-200',
    default: 'bg-gray-50 text-gray-600 border-gray-200',
  }

  const style = variants[variant] || variants.default

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}>
      {children}
    </span>
  )
}
