# Lexi Backend API Documentation

Dokumentasi lengkap semua endpoint API yang tersedia di Lexi Backend.

## Base URL
```
http://localhost:3000/api
```

## 📋 Endpoints Dokumen

### 1. Create Document (POST)
**Endpoint:** `POST /documents`

Buat dokumen baru.

**Request Body:**
```json
{
  "title": "Judul Dokumen",
  "content": "Isi dokumen",
  "author": "Nama Pengarang",
  "tags": ["tag1", "tag2"]
}
```

**Response:**
```json
{
  "message": "Dokumen berhasil dibuat",
  "document": {
    "_id": "mongo_id",
    "title": "Judul Dokumen",
    "content": "Isi dokumen",
    "author": "Nama Pengarang",
    "tags": ["tag1", "tag2"],
    "status": "draft",
    "wordCount": 3,
    "aiSummary": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Get All Documents (GET)
**Endpoint:** `GET /documents`

Ambil semua dokumen dengan pagination.

**Query Parameters:**
- `page` (number) - Halaman (default: 1)
- `limit` (number) - Dokumen per halaman (default: 10)
- `status` (string) - Filter status: `draft`, `published`, `archived`

**Example:**
```
GET /documents?page=1&limit=10&status=published
```

**Response:**
```json
{
  "documents": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

### 3. Get Document by ID (GET)
**Endpoint:** `GET /documents/:id`

Ambil dokumen spesifik berdasarkan ID.

**Response:**
```json
{
  "document": {
    "_id": "mongo_id",
    "title": "...",
    "content": "...",
    ...
  }
}
```

### 4. Update Document (PUT)
**Endpoint:** `PUT /documents/:id`

Update dokumen yang ada.

**Request Body:**
```json
{
  "title": "Judul Baru",
  "content": "Isi baru",
  "author": "Pengarang Baru",
  "tags": ["tag1", "tag2"],
  "status": "published"
}
```

### 5. Delete Document (DELETE)
**Endpoint:** `DELETE /documents/:id`

Hapus dokumen.

**Response:**
```json
{
  "message": "Dokumen berhasil dihapus",
  "deletedDocument": {...}
}
```

### 6. Search Documents (GET)
**Endpoint:** `GET /documents/search`

Cari dokumen berdasarkan keyword.

**Query Parameters:**
- `q` (string) - Keyword pencarian

**Example:**
```
GET /documents/search?q=penting
```

### 7. Generate Summary (POST)
**Endpoint:** `POST /documents/:id/summarize`

Generate AI summary untuk dokumen.

**Response:**
```json
{
  "message": "Summary berhasil dibuat",
  "documentId": "mongo_id",
  "summary": "Ringkasan singkat dari dokumen..."
}
```

### 8. Get Document Statistics (GET)
**Endpoint:** `GET /documents/stats/overview`

Dapatkan statistik dokumen.

**Response:**
```json
{
  "statistics": {
    "totalDocuments": 100,
    "byStatus": {
      "draft": 40,
      "published": 50,
      "archived": 10
    },
    "averageWordCount": 250
  }
}
```

---

## 🔤 Endpoints Text Processing

### 1. Summarize Text (POST)
**Endpoint:** `POST /text/summarize`

Rangkum teks menggunakan AI.

**Request Body:**
```json
{
  "text": "Teks yang ingin dirangkum...",
  "maxTokens": 500
}
```

**Response:**
```json
{
  "original": "Teks asli...",
  "summary": "Ringkasan...",
  "originalLength": 1000,
  "summaryLength": 200,
  "compressionRatio": "80%"
}
```

### 2. Analyze Sentiment (POST)
**Endpoint:** `POST /text/sentiment`

Analisis sentimen teks (positif/negatif/neutral).

**Request Body:**
```json
{
  "text": "Teks yang ingin dianalisis..."
}
```

**Response:**
```json
{
  "text": "Teks yang ingin dianalisis...",
  "sentiment": {
    "sentiment": "positive",
    "confidence": 0.95,
    "explanation": "Teks mengandung kata-kata positif..."
  }
}
```

### 3. Generate Content (POST)
**Endpoint:** `POST /text/generate`

Generate konten kreatif dari prompt.

**Request Body:**
```json
{
  "prompt": "Tulis cerita pendek tentang...",
  "maxTokens": 1000
}
```

### 4. Edit Text (POST)
**Endpoint:** `POST /text/edit`

Edit atau improve teks.

**Request Body:**
```json
{
  "text": "Teks yang ingin diedit...",
  "instruction": "improve grammar and make it more professional"
}
```

### 5. Translate Text (POST)
**Endpoint:** `POST /text/translate`

Terjemahkan teks ke bahasa lain.

**Request Body:**
```json
{
  "text": "Halo dunia",
  "targetLanguage": "English"
}
```

### 6. Extract Keywords (POST)
**Endpoint:** `POST /text/extract-keywords`

Extract keywords dari teks.

**Request Body:**
```json
{
  "text": "Teks untuk extract keywords...",
  "count": 10
}
```

**Response:**
```json
{
  "text": "Teks untuk extract keywords...",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "count": 3
}
```

### 7. Check Grammar (POST)
**Endpoint:** `POST /text/check-grammar`

Check grammar dan spelling.

**Request Body:**
```json
{
  "text": "Teks yang ingin dicek..."
}
```

**Response:**
```json
{
  "original": "Teks asli...",
  "result": {
    "errors": [...],
    "corrected_text": "Teks yang sudah diperbaiki...",
    "score": 85
  }
}
```

---

## 🏥 Health Check

### Get Server Status (GET)
**Endpoint:** `GET /health`

Check kesehatan server.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600
}
```

---

## 🔐 Authentication

Saat ini API tidak memerlukan authentication. Implementasi JWT atau authentication lainnya dapat ditambahkan di masa depan.

---

## ⚠️ Error Responses

Semua error response mengikuti format:

```json
{
  "error": "Deskripsi error",
  "status": 400,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Common Error Codes:
- `400` - Bad Request (input tidak valid)
- `404` - Not Found (resource tidak ditemukan)
- `500` - Internal Server Error
- `429` - Too Many Requests (rate limit exceeded)

---

## 🚀 Testing dengan cURL

### Create Document
```bash
curl -X POST http://localhost:3000/api/documents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Dokumen Saya",
    "content": "Ini adalah isi dokumen",
    "author": "John Doe"
  }'
```

### Summarize Text
```bash
curl -X POST http://localhost:3000/api/text/summarize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Lorem ipsum dolor sit amet, consectetur adipiscing elit..."
  }'
```

### Get All Documents
```bash
curl http://localhost:3000/api/documents
```

### Check Health
```bash
curl http://localhost:3000/health
```

---

## 📝 Setup & Running

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env dan masukkan CLAUDE_API_KEY Anda
```

### 3. Run Server
```bash
npm start      # Production mode
npm run dev    # Development mode dengan auto-reload
```

### 4. Access API
- Base URL: `http://localhost:3000/api`
- Health: `http://localhost:3000/health`

---

## 🔑 Environment Variables

- `PORT` - Port server (default: 3000)
- `CLAUDE_API_KEY` - API key untuk Claude AI
- `MONGODB_URI` - Connection string MongoDB
- `CORS_ORIGIN` - Allowed origins untuk CORS
- `RATE_LIMIT_MAX` - Max requests per 15 menit
