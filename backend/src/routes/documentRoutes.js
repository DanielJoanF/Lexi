const express = require('express');
const documentController = require('../controllers/documentController');

const router = express.Router();

// CRUD Endpoints
router.post('/', documentController.createDocument);
router.get('/', documentController.getAllDocuments);
router.get('/search', documentController.searchDocuments);
router.get('/stats/overview', documentController.getDocumentStats);
router.get('/:id', documentController.getDocumentById);
router.put('/:id', documentController.updateDocument);
router.delete('/:id', documentController.deleteDocument);

// AI Features
router.post('/:id/summarize', documentController.generateSummary);

module.exports = router;
