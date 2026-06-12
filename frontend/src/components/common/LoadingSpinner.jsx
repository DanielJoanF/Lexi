// src/components/common/LoadingSpinner.jsx
export default function LoadingSpinner({ size = 'md' }) {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }
  
  return (
    <div className="flex justify-center items-center" role="status">
      <div className={`${sizes[size]} border-4 border-[var(--color-primary)]/20 border-t-[var(--color-primary)] rounded-full animate-spin`} />
      <span className="sr-only">Memuat...</span>
    </div>
  )
}