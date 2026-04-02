import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Validation middleware
 * Checks for validation errors from express-validator
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg).join(', ');
    return next(AppError.badRequest(errorMessages));
  }

  next();
};

export default validate;
