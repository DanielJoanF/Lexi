import Document from '../models/Document.js';

/**
 * POST /api/documents
 * Membuat dokumen baru (menyimpan hasil pemrosesan teks).
 */
export const createDocument = async (req, res, next) => {
  try {
    const { title, originalText, simplifiedText, summary, difficultWords } = req.body;

    if (!title || !originalText || !simplifiedText) {
      const err = new Error('Field "title", "originalText", dan "simplifiedText" wajib diisi.');
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const doc = await Document.create({
      title,
      originalText,
      simplifiedText,
      summary: summary || [],
      difficultWords: difficultWords || [],
    });

    res.status(201).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/documents
 * Mengambil daftar semua dokumen aktif (non-deleted), diurutkan terbaru.
 */
export const getDocuments = async (req, res, next) => {
  try {
    const docs = await Document.find({ deletedAt: null })
      .sort({ createdAt: -1 })
      .select('title summary createdAt');

    res.status(200).json({
      success: true,
      count: docs.length,
      data: docs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/documents/:id
 * Mengambil detail satu dokumen berdasarkan ID.
 */
export const getDocumentById = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.id,
      deletedAt: null,
    });

    if (!doc) {
      const err = new Error('Dokumen tidak ditemukan.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    res.status(200).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    // Tangani CastError (invalid MongoDB ObjectId)
    if (error.name === 'CastError') {
      const err = new Error('ID dokumen tidak valid.');
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }
    next(error);
  }
};

/**
 * DELETE /api/documents/:id
 * Soft delete dokumen (set deletedAt ke waktu sekarang).
 */
export const deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );

    if (!doc) {
      const err = new Error('Dokumen tidak ditemukan atau sudah dihapus.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    res.status(200).json({
      success: true,
      message: 'Dokumen berhasil dihapus.',
    });
  } catch (error) {
    if (error.name === 'CastError') {
      const err = new Error('ID dokumen tidak valid.');
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }
    next(error);
  }
};
