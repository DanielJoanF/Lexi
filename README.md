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
sibaca/
├── public/
│   └── fonts/
│       └── OpenDyslexic-Regular.woff2
├── src/
│   ├── app/
│   │   ├── layout.jsx                  # root layout, providers
│   │   ├── page.jsx                    # Home/Landing page
│   │   ├── globals.css                 # Tailwind + custom font-face
│   │   ├── upload/
│   │   │   └── page.jsx
│   │   ├── reader/
│   │   │   └── [id]/
│   │   │       └── page.jsx            # dynamic route per dokumen
│   │   ├── history/
│   │   │   └── page.jsx
│   │   └── api/
│   │       ├── simplify/
│   │       │   └── route.js            # POST: kirim teks → Claude API
│   │       ├── documents/
│   │       │   ├── route.js            # GET (list), POST (create)
│   │       │   └── [id]/
│   │       │       └── route.js        # GET, DELETE per dokumen
│   │       └── glossary/
│   │           └── route.js            # opsional: endpoint definisi kata sulit
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── upload/
│   │   │   ├── UploadZone.jsx
│   │   │   ├── CameraCapture.jsx
│   │   │   └── ImagePreview.jsx
│   │   ├── reader/
│   │   │   ├── TextReader.jsx
│   │   │   ├── AccessibilityToolbar.jsx
│   │   │   ├── WordTooltip.jsx
│   │   │   ├── SummaryCard.jsx
│   │   │   └── TTSControls.jsx
│   │   ├── dashboard/
│   │   │   ├── HistoryList.jsx
│   │   │   └── HistoryCard.jsx
│   │   └── common/
│   │       ├── Button.jsx
│   │       ├── LoadingSpinner.jsx
│   │       ├── ProgressBar.jsx
│   │       └── Card.jsx
│   │
│   ├── hooks/
│   │   ├── useOCR.js                   # wrapper Tesseract.js (client-side)
│   │   ├── useTTS.js                   # wrapper Web Speech API
│   │   └── useAccessibilitySettings.js
│   │
│   ├── context/
│   │   └── AccessibilityContext.jsx    # global state: font, size, contrast
│   │
│   ├── lib/
│   │   ├── claude.js                   # wrapper Anthropic API (server-side)
│   │   ├── db.js                       # koneksi MongoDB
│   │   └── ocrHelpers.js               # util tambahan OCR
│   │
│   ├── models/
│   │   └── Document.js                 # Mongoose schema
│   │
│   └── utils/
│       ├── textProcessing.js
│       └── constants.js
│
├── .env.local.example
├── next.config.mjs
├── tailwind.config.js
├── postcss.config.js
├── jsconfig.json (atau tsconfig.json jika TS)
├── package.json
└── README.md
```

## 🛠️ Kontribusi
1. Fork Repositori ini.
2. Buat branch fitur baru (`git checkout -b fitur/fitur-baru`).
3. Commit perubahan Anda (`git commit -m 'Menambahkan fitur baru'`).
4. Push ke branch tersebut (`git push origin fitur/fitur-baru`).
5. Buat Pull Request baru.
