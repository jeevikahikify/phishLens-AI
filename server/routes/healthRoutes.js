import express from 'express';
import { getDatabaseStatus } from '../config/db.js';

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Check API server and MongoDB connection health
 * @access  Public
 */
router.get('/', (req, res) => {
  const dbStatus = getDatabaseStatus();

  res.status(200).json({
    success: true,
    service: 'PhishLens AI API',
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
});

export default router;
