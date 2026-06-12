// src/utils/textProcessing.js
export function getWordDefinition(word) {
  const dictionary = {
    'mengimplementasikan': 'melaksanakan atau menerapkan ide/rencana ke dalam tindakan nyata',
    'bertanggungjawab': 'wajib menanggung segala sesuatu yang menjadi tugasnya',
    'berkesinambungan': 'terus-menerus terjadi atau berlangsung tanpa putus',
    'rekomendasi': 'saran atau usulan yang diberikan kepada seseorang',
    'analisis': 'kegiatan berpikir untuk menguraikan suatu hal menjadi bagian-bagian yang lebih kecil',
    'efektif': 'memberikan hasil yang sesuai dengan tujuan yang diharapkan',
    'efisien': 'melakukan sesuatu dengan cara terbaik tanpa membuang waktu atau energi',
    'komprehensif': 'luas dan lengkap mencakup banyak hal',
    'prioritas': 'hal yang diutamakan atau didahulukan',
    'strategi': 'rencana cermat untuk mencapai tujuan',
    'evaluasi': 'penilaian atau penaksiran terhadap sesuatu',
    'kolaborasi': 'kerja sama antara beberapa pihak',
  }
  
  const lowerWord = word.toLowerCase()
  return dictionary[lowerWord] || 'Klik kata untuk mendengar pelafalan atau tanyakan pada guru/orang tua untuk penjelasannya.'
}

export function generateSummary(text) {
  if (!text) return 'Teks belum tersedia'
  
  // Split into sentences
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 30)
  
  // Take first 3-4 sentences as summary
  const summarySentences = sentences.slice(0, 4)
  
  if (summarySentences.length === 0) {
    const words = text.split(/\s+/)
    return words.slice(0, 50).join(' ') + (words.length > 50 ? '...' : '')
  }
  
  return summarySentences.map(s => s.trim()).join('\n')
}

export function simplifyText(text) {
  // Basic text simplification - replace complex words
  let simplified = text
  
  const replacements = {
    'mengimplementasikan': 'melaksanakan',
    'bertanggungjawab': 'bertugas',
    'berkesinambungan': 'terus-menerus',
    'rekomendasi': 'saran',
    'analisis': 'pembahasan',
    'komprehensif': 'lengkap',
    'prioritas': 'utama',
    'strategi': 'rencana',
    'evaluasi': 'penilaian',
    'kolaborasi': 'kerja sama',
  }
  
  for (const [complex, simple] of Object.entries(replacements)) {
    const regex = new RegExp(complex, 'gi')
    simplified = simplified.replace(regex, simple)
  }
  
  return simplified
}