// src/components/common/ProgressBar.jsx
export default function ProgressBar({ progress = 0, label = 'Memproses...' }) {
  const safeProgress = Math.min(100, Math.max(0, progress))
  
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between mb-2 text-sm text-[var(--color-text)]/70">
          <span>{label}</span>
          <span>{Math.round(safeProgress)}%</span>
        </div>
      )}
      <div className="w-full bg-[var(--color-secondary)]/20 rounded-full h-3 overflow-hidden">
        <div 
          className="bg-[var(--color-primary)] h-full rounded-full transition-all duration-300 ease-out"
          style={{ width: `${safeProgress}%` }}
          role="progressbar"
          aria-valuenow={safeProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  )
}