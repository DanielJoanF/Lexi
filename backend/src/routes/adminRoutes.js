import express from 'express';
import {
  getAnalitik,
  getStatistics,
  getFormatStats,
  getActiveUsers,
  getAdminDocuments,
  getAdminDocumentById,
  deleteAdminDocument,
  getSettings,
  updateSettings
} from '../controllers/adminController.js';

const router = express.Router();

/**
 * Route legacy untuk data analitik (backward compatibility)
 */
router.get('/analitik', getAnalitik);

/**
 * Route baru untuk SiBaca Admin Dashboard
 */
router.get('/statistics', getStatistics);
router.get('/statistics/formats', getFormatStats);
router.get('/users/active', getActiveUsers);
router.get('/documents', getAdminDocuments);
router.get('/documents/:id', getAdminDocumentById);
router.delete('/documents/:id', deleteAdminDocument);

// Settings management
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
