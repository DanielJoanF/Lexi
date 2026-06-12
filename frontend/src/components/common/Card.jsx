// src/components/common/Card.jsx
export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-bg rounded-2xl shadow-soft border border-secondary/20 transition-colors ${className}`}>
      {children}
    </div>
  )
}