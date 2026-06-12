import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Document Schema — Menyimpan hasil pemrosesan dokumen dari AI.
 * Mendukung soft delete via field `deletedAt`.
 */
const documentSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Judul dokumen wajib diisi'],
    trim: true,
    maxlength: [200, 'Judul maksimal 200 karakter'],
  },
  originalText: {
    type: String,
    required: [true, 'Teks asli wajib diisi'],
  },
  simplifiedText: {
    type: String,
    required: [true, 'Teks hasil simplifikasi wajib diisi'],
  },
  summary: {
    type: [String],
    default: [],
  },
  difficultWords: {
    type: [
      {
        word: { type: String, required: true },
        definition: { type: String, required: true },
      },
    ],
    default: [],
  },
  deletedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index pada createdAt (descending) untuk query history yang efisien
documentSchema.index({ createdAt: -1 });

// Index pada deletedAt untuk filter dokumen aktif (soft delete)
documentSchema.index({ deletedAt: 1 });

const Document = mongoose.model('Document', documentSchema);

export default Document;
