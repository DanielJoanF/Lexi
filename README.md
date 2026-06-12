# Lexi

Selamat datang di proyek **Lexi**! Ini adalah repositori awal untuk pengembangan proyek Lexi.

## 📌 Deskripsi Singkat
[Tulis deskripsi singkat tentang tujuan proyek Lexi di sini.]

## 🚀 Memulai (Getting Started)

### Prasyarat
Sebelum memulai, pastikan Anda telah menginstal peralatan berikut di sistem Anda:
*   [Git](https://git-scm.com/)
*   [Node.js](https://nodejs.org/) (Rekomendasi versi LTS) ATAU [Python 3.x](https://www.python.org/) (sesuai kebutuhan teknologi stack)

### Instalasi & Setup Awal
1.  Clone repositori ini (jika sudah di-push ke remote):
    ```bash
    git clone <repository-url>
    cd Lexi
    ```
2.  Duplikat file konfigurasi environment dan sesuaikan nilainya:
    ```bash
    cp .env.example .env
    ```
3.  Instal dependensi (sesuaikan dengan stack yang dipilih):
    *   **Node.js / NPM**:
        ```bash
        npm install
        ```
    *   **Python**:
        ```bash
        python -m venv .venv
        source .venv/bin/activate  # Untuk Windows: .venv\Scripts\activate
        pip install -r requirements.txt
        ```

## 📁 Struktur Folder Proyek
Berikut adalah rancangan struktur folder dasar yang direkomendasikan:
```text
Lexi/
├── frontend/                           # Next.js (App Router)
│   ├── public/
│   │   └── fonts/
│   │       └── OpenDyslexic-Regular.woff2
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.jsx
│   │   │   ├── page.jsx                 # Home/Landing
│   │   │   ├── globals.css
│   │   │   ├── upload/
│   │   │   │   └── page.jsx
│   │   │   ├── reader/
│   │   │   │   └── [id]/
│   │   │   │       └── page.jsx
│   │   │   └── history/
│   │   │       └── page.jsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Footer.jsx
│   │   │   ├── upload/
│   │   │   │   ├── UploadZone.jsx
│   │   │   │   ├── CameraCapture.jsx
│   │   │   │   └── ImagePreview.jsx
│   │   │   ├── reader/
│   │   │   │   ├── TextReader.jsx
│   │   │   │   ├── AccessibilityToolbar.jsx
│   │   │   │   ├── WordTooltip.jsx
│   │   │   │   ├── SummaryCard.jsx
│   │   │   │   └── TTSControls.jsx
│   │   │   ├── dashboard/
│   │   │   │   ├── HistoryList.jsx
│   │   │   │   └── HistoryCard.jsx
│   │   │   └── common/
│   │   │       ├── Button.jsx
│   │   │       ├── LoadingSpinner.jsx
│   │   │       ├── ProgressBar.jsx
│   │   │       └── Card.jsx
│   │   ├── hooks/
│   │   │   ├── useOCR.js                # Tesseract.js wrapper
│   │   │   ├── useTTS.js                # Web Speech API wrapper
│   │   │   └── useAccessibilitySettings.js
│   │   ├── context/
│   │   │   └── AccessibilityContext.jsx
│   │   ├── services/
│   │   │   └── api.js                   # axios/fetch wrapper ke backend
│   │   └── utils/
│   │       ├── textProcessing.js
│   │       └── constants.js
│   ├── .env.local.example               # NEXT_PUBLIC_API_BASE_URL
│   ├── next.config.mjs
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── backend/                             # Node.js + Express
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── textController.js        # simplify, glossary, summary
│   │   │   └── documentController.js    # CRUD dokumen/history
│   │   ├── routes/
│   │   │   ├── textRoutes.js
│   │   │   └── documentRoutes.js
│   │   ├── services/
│   │   │   └── claudeService.js         # wrapper Anthropic API
│   │   ├── models/
│   │   │   └── Document.js              # Mongoose schema
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   ├── rateLimiter.js
│   │   │   └── cors.js
│   │   ├── config/
│   │   │   └── db.js
│   │   └── app.js
│   ├── server.js
│   ├── .env.example                     # ANTHROPIC_API_KEY, MONGODB_URI, PORT
│   └── package.json
│
├── docs/
│   ├── proposal.pdf
│   ├── design.md
│   └── architecture.md
│
├── .gitignore
└── README.md
```

## 🤝 Panduan Kolaborator (GitHub Workflow)

Untuk menjaga kerapian repositori dan alur kerja tim, seluruh kolaborator diharapkan mengikuti alur kerja (*Git Workflow*) berikut:

### 1. Kloning Repositori & Persiapan
Jika Anda belum mengkloning repositori ini ke komputer lokal Anda:
```bash
git clone git@github.com:DanielJoanF/Lexi.git
cd Lexi
```

### 2. Sinkronisasi Branch `main`
Sebelum mulai membuat fitur baru atau memperbaiki bug, selalu pastikan branch `main` lokal Anda adalah yang paling mutakhir:
```bash
git checkout main
git pull origin main
```

### 3. Membuat Branch Baru
Jangan pernah melakukan commit langsung ke branch `main`. Buatlah branch baru dengan penamaan yang deskriptif berdasarkan tugas Anda:
*   Fitur baru: `feat/nama-fitur`
*   Perbaikan bug: `fix/nama-bug`
*   Dokumentasi: `docs/nama-dokumentasi`
*   Refaktor/Optimasi: `refactor/nama-refaktor`

Contoh pembuatan branch:
```bash
git checkout -b feat/tampilan-upload
```

### 4. Melakukan Commit (Conventional Commits)
Gunakan pesan commit yang jelas dan deskriptif. Disarankan mengikuti format *Conventional Commits*:
*   `feat: menambahkan fitur upload kamera`
*   `fix: memperbaiki bug pada layout navbar`
*   `docs: memperbarui panduan instalasi di readme`

Cara commit:
```bash
git add .
git commit -m "feat: menambahkan komponen kamera untuk upload"
```

### 5. Mengirim Perubahan ke GitHub
Push branch lokal Anda ke repositori GitHub:
```bash
git push -u origin feat/tampilan-upload
```

### 6. Membuat Pull Request (PR)
1. Buka halaman repositori di GitHub.
2. Anda akan melihat tombol kuning bertuliskan **"Compare & pull request"** untuk branch yang baru saja Anda push. Klik tombol tersebut.
3. Berikan deskripsi yang jelas tentang perubahan yang Anda lakukan pada PR tersebut.
4. Minta anggota tim lainnya untuk melakukan *review*.
5. Setelah disetujui (dan tidak ada konflik), PR dapat di-merge ke branch `main`.

---

> [!IMPORTANT]
> **Mengatasi Konflik (Conflict Resolution)**
> Jika terjadi konflik saat mengajukan Pull Request, selesaikan konflik tersebut di branch lokal Anda dengan cara menarik perubahan terbaru dari `main` ke branch Anda:
> ```bash
> git checkout feat/tampilan-upload
> git fetch origin
> git merge origin/main
> ```
> Selesaikan konflik pada file yang bermasalah di text editor Anda, kemudian lakukan commit dan push kembali.

