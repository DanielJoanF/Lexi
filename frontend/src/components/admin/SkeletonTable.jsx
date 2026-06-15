// src/components/admin/SkeletonTable.jsx
// Animated pulse skeleton rows matching DocumentTable layout

export default function SkeletonTable({ rows = 5 }) {
  return (
    <div className="animate-pulse">
      {/* Header row */}
      <div className="grid grid-cols-7 gap-4 px-6 py-3 border-b border-gray-100">
        {['w-8', 'w-40', 'w-16', 'w-24', 'w-20', 'w-20', 'w-20'].map((width, i) => (
          <div key={i} className={`h-4 bg-gray-200 rounded ${width}`} />
        ))}
      </div>
      {/* Data rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="grid grid-cols-7 gap-4 px-6 py-4 border-b border-gray-50">
          <div className="h-4 bg-gray-100 rounded w-6" />
          <div className="h-4 bg-gray-100 rounded w-36" />
          <div className="h-5 bg-gray-100 rounded-full w-14" />
          <div className="h-4 bg-gray-100 rounded w-20" />
          <div className="h-4 bg-gray-100 rounded w-16" />
          <div className="h-5 bg-gray-100 rounded-full w-18" />
          <div className="flex gap-2">
            <div className="h-8 w-8 bg-gray-100 rounded-lg" />
            <div className="h-8 w-8 bg-gray-100 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )
}
