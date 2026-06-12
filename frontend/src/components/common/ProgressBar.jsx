// src/components/common/ProgressBar.jsx
export default function ProgressBar({ progress = 0, label = 'Memproses...' }) {
  const safeProgress = Math.min(100, Math.max(0, progress))
  
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-end mb-3">
          <span className="text-lg font-medium text-text">{label}</span>
          <span className="text-lg font-bold text-primary">{Math.round(safeProgress)}%</span>
        </div>
      )}
      <div className="w-full bg-secondary/20 rounded-full h-6 overflow-hidden">
        <div 
          className="bg-primary h-full rounded-full transition-all duration-300 ease-out"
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