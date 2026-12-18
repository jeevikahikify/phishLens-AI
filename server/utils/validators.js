import mongoose from 'mongoose';
import net from 'node:net';
import AppError from './AppError.js';

export const INPUT_LIMITS = {
  URL_MAX_LENGTH: 2048,
  MESSAGE_MIN_LENGTH: 1,
  MESSAGE_MAX_LENGTH: 10000,
};

export const SUPPORTED_SCAN_TYPES = ['url', 'message'];

/**
 * Validates that a scan type is one of the supported values ('url' or 'message').
 */
export const validateScanType = (type) => {
  if (typeof type !== 'string' || !SUPPORTED_SCAN_TYPES.includes(type.trim().toLowerCase())) {
    throw new AppError(
      `Unsupported scan type. Supported types are: ${SUPPORTED_SCAN_TYPES.join(', ')}.`,
      400
    );
  }
  return type.trim().toLowerCase();
};

/**
 * Validates a URL string structurally without ever fetching, resolving, or opening it.
 */
export const validateUrlInput = (rawUrl) => {
  if (typeof rawUrl !== 'string') {
    throw new AppError('URL input must be a text string.', 400);
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new AppError('URL input cannot be empty.', 400);
  }

  if (trimmed.length > INPUT_LIMITS.URL_MAX_LENGTH) {
    throw new AppError(
      `URL input exceeds maximum allowed length of ${INPUT_LIMITS.URL_MAX_LENGTH} characters.`,
      400
    );
  }

  if (/\s/.test(trimmed)) {
    throw new AppError('Invalid URL format: URLs cannot contain spaces or line breaks.', 400);
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError(
      'Invalid URL format. Please include a valid scheme such as https:// or http://.',
      400
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError(
      `Unsupported URL protocol "${parsed.protocol}". Only http:// and https:// URLs are supported.`,
      400
    );
  }

  const hostname = parsed.hostname;
  if (!hostname) {
    throw new AppError('Invalid URL format: missing destination hostname.', 400);
  }

  // Strip IPv6 brackets when checking net.isIP
  const bareHost = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;

  const isIp = net.isIP(bareHost) !== 0;
  const hasDomainDot = hostname.includes('.') && !hostname.startsWith('.') && !hostname.endsWith('.');

  if (!isIp && !hasDomainDot && hostname !== 'localhost') {
    throw new AppError('Invalid URL format: hostname must be a valid domain or IP address.', 400);
  }

  return {
    normalizedUrl: trimmed,
    parsedUrl: parsed,
  };
};

/**
 * Validates an email or text message payload.
 */
export const validateMessageInput = (rawMessage) => {
  if (typeof rawMessage !== 'string') {
    throw new AppError('Message input must be a text string.', 400);
  }

  const trimmed = rawMessage.trim();
  if (trimmed.length < INPUT_LIMITS.MESSAGE_MIN_LENGTH) {
    throw new AppError('Message input cannot be empty.', 400);
  }

  if (trimmed.length > INPUT_LIMITS.MESSAGE_MAX_LENGTH) {
    throw new AppError(
      `Message input exceeds maximum allowed length of ${INPUT_LIMITS.MESSAGE_MAX_LENGTH} characters.`,
      400
    );
  }

  return trimmed;
};

/**
 * Validates a MongoDB ObjectId string before querying the database.
 */
export const validateObjectId = (id) => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid scan record ID format.', 400);
  }
  return id;
};

const VALID_CLASSIFICATIONS = ['Low Risk', 'Suspicious', 'High Risk'];

/**
 * Validates optional classification query filter.
 */
export const validateClassification = (classification) => {
  if (typeof classification !== 'string' || !VALID_CLASSIFICATIONS.includes(classification.trim())) {
    throw new AppError(
      `Unsupported classification filter. Supported values are: ${VALID_CLASSIFICATIONS.join(', ')}.`,
      400
    );
  }
  return classification.trim();
};

/**
 * Validates pagination query parameters (page >= 1, 1 <= limit <= 100).
 */
export const validatePaginationQuery = (rawPage, rawLimit) => {
  const page = rawPage === undefined ? 1 : Number(rawPage);
  const limit = rawLimit === undefined ? 10 : Number(rawLimit);

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError('Invalid "page" query parameter. Must be a positive integer.', 400);
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError(
      'Invalid "limit" query parameter. Must be an integer between 1 and 100.',
      400
    );
  }

  return { page, limit };
};

/**
 * Escapes special RegExp characters in user search text so regex queries remain safe.
 */
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
