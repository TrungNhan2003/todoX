import AppError from '../utils/AppError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { logger } from '../utils/logger.js';

/**
 * Global error handling middleware
 */
export const errorHandler = (err, req, res, next) => {
  // Log error with proper string message + meta object
  logger.error(`[${err.name || 'Error'}] ${err.message}`, {
    stack: err.stack,
    path: req.path,
    method: req.method,
    ...(err.code ? { code: err.code } : {}),
  });

  // Operational error (trusted)
  if (err.isOperational) {
    return res.status(err.statusCode).json(
      ApiResponse.error(err.message, err.statusCode)
    );
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json(
      ApiResponse.error(messages.join(', '), 400)
    );
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json(
      ApiResponse.error(`${field} đã tồn tại`, 400)
    );
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json(
      ApiResponse.error('ID không hợp lệ', 400)
    );
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(
      ApiResponse.error('Token không hợp lệ', 401)
    );
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(
      ApiResponse.error('Token đã hết hạn', 401)
    );
  }

  // Default error (don't leak details in production)
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Có lỗi xảy ra'
      : err.message;

  return res.status(500).json(
    ApiResponse.error(message, 500)
  );
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, res, next) => {
  res.status(404).json(
    ApiResponse.error(`Route ${req.originalUrl} not found`, 404)
  );
};

export default errorHandler;
