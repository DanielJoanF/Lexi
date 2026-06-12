const Document = require('../models/Document');
const claudeService = require('../services/claudeService');

/**
 * Buat dokumen baru
 * @route POST /api/documents
 * @param {string} title - Judul dokumen (required)
 * @param {string} content - Isi dokumen (optional)
 * @param {string} author - Nama pengarang (optional)
 * @param {Array} tags - Tag dokumen (optional)
 */
exports.createDocument = async (req, res) => {
  try {
    const { title, content = '', author = 'Anonymous', tags = [] } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title adalah required' });
    }

    const wordCount = content.trim().split(/\s+/).filter((word) => word.length > 0).length;

    const newDocument = await Document.create({
      title,
      content,
      author,
      tags,
      wordCount,
    });

    res.status(201).json({
      message: 'Dokumen berhasil dibuat',
      document: newDocument,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Ambil semua dokumen dengan pagination
 * @route GET /api/documents
 * @query {number} page - Halaman (default: 1)
 * @query {number} limit - Jumlah dokumen per halaman (default: 10)
 * @query {string} status - Filter by status (draft/published/archived)
 */
exports.getAllDocuments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { status } = req.query;

    const filter = status ? { status } : {};
    const skip = (page - 1) * limit;

    const documents = await Document.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });

    const total = await Document.countDocuments(filter);

    res.status(200).json({
      documents,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Ambil dokumen berdasarkan ID
 * @route GET /api/documents/:id
 */
exports.getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan' });
    }

    res.status(200).json({
      document,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Update dokumen
 * @route PUT /api/documents/:id
 * @body {string} title - Judul dokumen (optional)
 * @body {string} content - Isi dokumen (optional)
 * @body {string} author - Nama pengarang (optional)
 * @body {Array} tags - Tag dokumen (optional)
 * @body {string} status - Status dokumen (optional)
 */
exports.updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, author, tags, status } = req.body;

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan' });
    }

    // Update fields
    if (title !== undefined) document.title = title;
    if (content !== undefined) {
      document.content = content;
      // Hitung word count
      document.wordCount = content.trim().split(/\s+/).filter((word) => word.length > 0).length;
    }
    if (author !== undefined) document.author = author;
    if (tags !== undefined) document.tags = tags;
    if (status !== undefined && ['draft', 'published', 'archived'].includes(status)) {
      document.status = status;
    }

    await document.save();

    res.status(200).json({
      message: 'Dokumen berhasil diupdate',
      document,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Hapus dokumen
 * @route DELETE /api/documents/:id
 */
exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document = await Document.findByIdAndDelete(id);
    if (!document) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Dokumen berhasil dihapus',
      deletedDocument: document,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Cari dokumen berdasarkan keyword
 * @route GET /api/documents/search?q=keyword
 */
exports.searchDocuments = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" diperlukan' });
    }

    const documents = await Document.find({
      $or: [{ title: { $regex: q, $options: 'i' } }, { content: { $regex: q, $options: 'i' } }, { tags: { $in: [new RegExp(q, 'i')] } }],
    });

    res.status(200).json({
      query: q,
      results: documents,
      count: documents.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Generate AI summary untuk dokumen
 * @route POST /api/documents/:id/summarize
 */
exports.generateSummary = async (req, res) => {
  try {
    const { id } = req.params;

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan' });
    }

    if (!document.content) {
      return res.status(400).json({ error: 'Dokumen tidak memiliki isi untuk dirangkum' });
    }

    const summary = await claudeService.generateSummary(document.content);
    document.aiSummary = summary;
    await document.save();

    res.status(200).json({
      message: 'Summary berhasil dibuat',
      documentId: id,
      summary,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get statistics dokumen
 * @route GET /api/documents/stats/overview
 */
exports.getDocumentStats = async (req, res) => {
  try {
    const totalDocuments = await Document.countDocuments();
    const draftCount = await Document.countDocuments({ status: 'draft' });
    const publishedCount = await Document.countDocuments({ status: 'published' });
    const archivedCount = await Document.countDocuments({ status: 'archived' });

    const avgWordCount = await Document.aggregate([{ $group: { _id: null, avg: { $avg: '$wordCount' } } }]);

    res.status(200).json({
      statistics: {
        totalDocuments,
        byStatus: {
          draft: draftCount,
          published: publishedCount,
          archived: archivedCount,
        },
        averageWordCount: avgWordCount[0]?.avg || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
