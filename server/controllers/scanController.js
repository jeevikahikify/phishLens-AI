import Scan from '../models/Scan.js';
import { analyzeUrl } from '../services/urlAnalyzer.js';
import { analyzeMessage } from '../services/messageAnalyzer.js';
import AppError from '../utils/AppError.js';
import { RISK_CLASSIFICATIONS } from '../utils/riskScoring.js';
import {
  escapeRegex,
  validateClassification,
  validateObjectId,
  validatePaginationQuery,
  validateScanType,
} from '../utils/validators.js';

const DUPLICATE_WINDOW_MS = 5000;

/**
 * Shared helper that checks for accidental rapid duplicate submissions
 * within a 5-second window and otherwise saves a newly analyzed scan.
 */
const saveOrReturnRecentScan = async (analysisResult) => {
  const windowStart = new Date(Date.now() - DUPLICATE_WINDOW_MS);

  const recentDuplicate = await Scan.findOne({
    type: analysisResult.type,
    input: analysisResult.input,
    createdAt: { $gte: windowStart },
  })
    .select('-__v')
    .sort({ createdAt: -1 });

  if (recentDuplicate) {
    return { scan: recentDuplicate, isDuplicate: true };
  }

  // Construct document strictly from server-side analysis (never trust client-supplied scores)
  const created = await Scan.create({
    type: analysisResult.type,
    input: analysisResult.input,
    riskScore: analysisResult.riskScore,
    classification: analysisResult.classification,
    indicators: analysisResult.indicators,
    explanation: analysisResult.explanation,
    recommendations: analysisResult.recommendations,
    disclaimer: analysisResult.disclaimer,
  });

  const scan = created.toObject();
  delete scan.__v;

  return { scan, isDuplicate: false };
};

/**
 * @route   POST /api/scans/url
 * @desc    Analyze a submitted URL string and save the result
 */
export const createUrlScan = async (req, res, next) => {
  try {
    const { url } = req.body || {};
    const analysis = analyzeUrl(url);
    const { scan, isDuplicate } = await saveOrReturnRecentScan(analysis);

    res.status(isDuplicate ? 200 : 201).json({
      success: true,
      message: isDuplicate
        ? 'Recent identical scan retrieved'
        : 'Scan completed successfully',
      data: { scan },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/scans/message
 * @desc    Analyze a submitted email/message text and save the result
 */
export const createMessageScan = async (req, res, next) => {
  try {
    const { message } = req.body || {};
    const analysis = analyzeMessage(message);
    const { scan, isDuplicate } = await saveOrReturnRecentScan(analysis);

    res.status(isDuplicate ? 200 : 201).json({
      success: true,
      message: isDuplicate
        ? 'Recent identical scan retrieved'
        : 'Scan completed successfully',
      data: { scan },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/scans
 * @desc    Retrieve paginated scan history with optional type, classification, and search filters
 */
export const getAllScans = async (req, res, next) => {
  try {
    const { page, limit } = validatePaginationQuery(req.query.page, req.query.limit);
    const filter = {};

    if (req.query.type !== undefined && String(req.query.type).trim() !== '') {
      filter.type = validateScanType(String(req.query.type));
    }

    if (
      req.query.classification !== undefined &&
      String(req.query.classification).trim() !== ''
    ) {
      filter.classification = validateClassification(String(req.query.classification));
    }

    if (req.query.search !== undefined && String(req.query.search).trim() !== '') {
      const searchText = String(req.query.search).trim();
      if (searchText.length > 200) {
        throw new AppError('Search query cannot exceed 200 characters.', 400);
      }
      const safeRegex = new RegExp(escapeRegex(searchText), 'i');
      filter.$or = [{ input: safeRegex }, { explanation: safeRegex }];
    }

    const skip = (page - 1) * limit;

    const [scans, total] = await Promise.all([
      Scan.find(filter)
        .select('-__v')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Scan.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    res.status(200).json({
      success: true,
      message: 'Scans retrieved successfully',
      data: {
        scans,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/scans/stats
 * @desc    Retrieve aggregated dashboard statistics and recent scan activity
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [aggregationResult, recentScans] = await Promise.all([
      Scan.aggregate([
        {
          $group: {
            _id: null,
            totalScans: { $sum: 1 },
            lowRiskScans: {
              $sum: {
                $cond: [{ $eq: ['$classification', RISK_CLASSIFICATIONS.LOW] }, 1, 0],
              },
            },
            suspiciousScans: {
              $sum: {
                $cond: [{ $eq: ['$classification', RISK_CLASSIFICATIONS.SUSPICIOUS] }, 1, 0],
              },
            },
            highRiskScans: {
              $sum: {
                $cond: [{ $eq: ['$classification', RISK_CLASSIFICATIONS.HIGH] }, 1, 0],
              },
            },
            urlScans: {
              $sum: { $cond: [{ $eq: ['$type', 'url'] }, 1, 0] },
            },
            messageScans: {
              $sum: { $cond: [{ $eq: ['$type', 'message'] }, 1, 0] },
            },
          },
        },
      ]),
      Scan.find().select('-__v').sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const stats = aggregationResult[0]
      ? {
          totalScans: aggregationResult[0].totalScans,
          lowRiskScans: aggregationResult[0].lowRiskScans,
          suspiciousScans: aggregationResult[0].suspiciousScans,
          highRiskScans: aggregationResult[0].highRiskScans,
          urlScans: aggregationResult[0].urlScans,
          messageScans: aggregationResult[0].messageScans,
        }
      : {
          totalScans: 0,
          lowRiskScans: 0,
          suspiciousScans: 0,
          highRiskScans: 0,
          urlScans: 0,
          messageScans: 0,
        };

    res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: {
        stats,
        recentScans,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/scans/:id
 * @desc    Retrieve a single scan by MongoDB ObjectId
 */
export const getScanById = async (req, res, next) => {
  try {
    const id = validateObjectId(req.params.id);
    const scan = await Scan.findById(id).select('-__v').lean();

    if (!scan) {
      throw new AppError('Scan record not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Scan retrieved successfully',
      data: { scan },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/scans/:id
 * @desc    Delete a single scan by MongoDB ObjectId
 */
export const deleteScan = async (req, res, next) => {
  try {
    const id = validateObjectId(req.params.id);
    const deleted = await Scan.findByIdAndDelete(id).select('-__v').lean();

    if (!deleted) {
      throw new AppError('Scan record not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Scan deleted successfully',
      data: { deletedId: deleted._id },
    });
  } catch (error) {
    next(error);
  }
};
