import express from 'express';
import { getAnalitik } from '../controllers/adminController.js';

const router = express.Router();

/**
 * Route untuk mendapatkan data analitik dokumen
 */
router.get('/analitik', getAnalitik);

export default router;
