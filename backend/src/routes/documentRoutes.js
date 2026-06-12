import { Router } from 'express';
import {
  createDocument,
  getDocuments,
  getDocumentById,
  deleteDocument,
} from '../controllers/documentController.js';

const router = Router();

// GET  /api/documents       — List semua dokumen aktif
router.get('/', getDocuments);

// POST /api/documents       — Simpan dokumen baru
router.post('/', createDocument);

// GET  /api/documents/:id   — Detail satu dokumen
router.get('/:id', getDocumentById);

// DELETE /api/documents/:id — Soft delete dokumen
router.delete('/:id', deleteDocument);

export default router;
