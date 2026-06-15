// src/components/admin/SkeletonCard.jsx
// Animated pulse skeleton matching StatCard dimensions

export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-gray-200 rounded-xl" />
        <div className="w-16 h-5 bg-gray-200 rounded-full" />
      </div>
      <div className="w-20 h-8 bg-gray-200 rounded-lg mb-2" />
      <div className="w-32 h-4 bg-gray-100 rounded-lg" />
    </div>
  )
}
