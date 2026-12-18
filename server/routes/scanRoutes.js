import express from 'express';
import {
  createMessageScan,
  createUrlScan,
  deleteScan,
  getAllScans,
  getDashboardStats,
  getScanById,
} from '../controllers/scanController.js';

const router = express.Router();

router.post('/url', createUrlScan);
router.post('/message', createMessageScan);
router.get('/', getAllScans);

// Register /stats BEFORE /:id so Express does not treat "stats" as a scan ID
router.get('/stats', getDashboardStats);
router.get('/:id', getScanById);
router.delete('/:id', deleteScan);

export default router;
