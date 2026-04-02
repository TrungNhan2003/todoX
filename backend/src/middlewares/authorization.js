import AppError from '../utils/AppError.js';
import { USER_ROLES } from '../utils/constants.js';

/**
 * Authorization middleware
 * Checks if user has required role
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized('Vui lòng đăng nhập'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        AppError.forbidden('Bạn không có quyền thực hiện hành động này')
      );
    }

    next();
  };
};

/**
 * Check if user is owner or admin
 */
export const isOwner = (resourceUserIdField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized('Vui lòng đăng nhập'));
    }

    const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];

    if (req.user.role === USER_ROLES.ADMIN || req.user.id === resourceUserId) {
      return next();
    }

    return next(AppError.forbidden('Bạn không có quyền thực hiện hành động này'));
  };
};

export default authorize;
