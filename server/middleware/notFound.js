import AppError from '../utils/AppError.js';

/**
 * Middleware that catches requests to undefined API routes
 * and forwards a 404 AppError to the centralized error handler.
 */
const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export default notFound;
