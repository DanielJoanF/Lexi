// src/utils/textProcessing.js
export function getWordDefinition(word) {
  const dictionary = {
    'mengimplementasikan': {
      meaning: 'melaksanakan atau menerapkan ide/rencana ke dalam tindakan nyata',
      synonym: 'menerapkan, melakukan, mewujudkan',
      example: 'Kita akan mengimplementasikan aturan baru minggu depan.'
    },
    'bertanggungjawab': {
      meaning: 'wajib menanggung segala sesuatu yang menjadi tugasnya',
      synonym: 'memikul tanggung jawab, berkewajiban',
      example: 'Setiap siswa bertanggungjawab menjaga kebersihan kelas.'
    },
    'berkesinambungan': {
      meaning: 'terus-menerus terjadi atau berlangsung tanpa putus',
      synonym: 'berkelanjutan, bersambung',
      example: 'Pembangunan harus dilakukan secara berkesinambungan.'
    },
    'rekomendasi': {
      meaning: 'saran atau usulan yang diberikan kepada seseorang',
      synonym: 'saran, anjuran',
      example: 'Dokter memberi rekomendasi agar banyak istirahat.'
    },
    'analisis': {
      meaning: 'kegiatan berpikir untuk menguraikan suatu hal menjadi bagian-bagian yang lebih kecil',
      synonym: 'penelaahan, penguraian',
      example: 'Kita perlu melakukan analisis terhadap masalah ini.'
    },
    'efektif': {
      meaning: 'memberikan hasil yang sesuai dengan tujuan yang diharapkan',
      synonym: 'mujarab, manjur, berhasil',
      example: 'Obat ini sangat efektif untuk menyembuhkan demam.'
    },
    'efisien': {
      meaning: 'melakukan sesuatu dengan cara terbaik tanpa membuang waktu atau energi',
      synonym: 'tepat guna, sangkil',
      example: 'Mesin baru ini lebih efisien dalam penggunaan listrik.'
    },
    'komprehensif': {
      meaning: 'luas dan lengkap mencakup banyak hal',
      synonym: 'menyeluruh, lengkap',
      example: 'Pemerintah memberikan penjelasan yang komprehensif.'
    },
    'prioritas': {
      meaning: 'hal yang diutamakan atau didahulukan',
      synonym: 'keutamaan, yang utama',
      example: 'Kesehatan anak-anak adalah prioritas kita.'
    },
    'strategi': {
      meaning: 'rencana cermat untuk mencapai tujuan',
      synonym: 'siasat, taktik, rencana',
      example: 'Tim kita butuh strategi baru untuk menang.'
    },
    'evaluasi': {
      meaning: 'penilaian atau penaksiran terhadap sesuatu',
      synonym: 'penilaian, apresiasi',
      example: 'Guru melakukan evaluasi setelah ujian selesai.'
    },
    'kolaborasi': {
      meaning: 'kerja sama antara beberapa pihak',
      synonym: 'kerja sama, gotong royong',
      example: 'Proyek ini butuh kolaborasi dari banyak orang.'
    },
  }
  
  const lowerWord = word.toLowerCase()
  return dictionary[lowerWord] || { 
    meaning: 'Klik kata untuk mendengar pelafalan atau tanyakan pada guru/orang tua untuk penjelasannya.',
    synonym: '',
    example: ''
  }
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