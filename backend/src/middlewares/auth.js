import { verifyToken } from '../services/authService.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = catchAsync(async (req, res, next) => {
  // Get token from header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw AppError.unauthorized('Vui lòng đăng nhập');
  }

  const token = authHeader.split(' ')[1];

  // Verify token
  const user = await verifyToken(token);

  // Attach user to request
  req.user = user;

  next();
});

export default authenticate;
