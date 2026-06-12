// src/components/layout/footer.jsx
export default function Footer() {
  return (
    <footer className="border-t border-secondary/20 py-8 mt-auto bg-bg transition-colors">
      <div className="max-w-container mx-auto px-4 text-center text-text/60 text-sm">
        <p>© {new Date().getFullYear()} Lexi - AI Pendamping Aksesibilitas Membaca</p>
        <p className="mt-1">Didesain agar mudah dibaca dan ramah aksesibilitas</p>
      </div>
    </footer>
  )
}