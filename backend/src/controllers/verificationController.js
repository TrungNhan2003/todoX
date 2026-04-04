import * as authService from '../services/authService.js';
import userRepository from '../repositories/userRepository.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';
import AppError from '../utils/AppError.js';


export const verifyEmail = catchAsync(async (req, res) => {
  const { token } = req.query;

  const result = await authService.verifyEmail(token);

  const { statusCode, response } = ApiResponse.ok(result.message, result.user);

  res.status(statusCode).json(response);
});


export const resendVerification = catchAsync(async (req, res) => {
  const { email } = req.body;

  await authService.resendVerificationEmail(email);

  const { statusCode, response } = ApiResponse.ok(
    'Email xác thực đã được gửi lại'
  );

  res.status(statusCode).json(response);
});

/**
 * Reset verification: delete user so they can re-register (for testing purposes)
 * POST /api/auth/reset-verification
 */
export const resetVerification = catchAsync(async (req, res) => {
  const { email } = req.body;

  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw AppError.notFound('Email không tồn tại trong hệ thống');
  }

  // Delete the user entirely so they can register again
  await userRepository.delete(user._id);

  const { statusCode, response } = ApiResponse.ok(
    `Đã xóa user ${email}. Bạn có thể đăng ký lại.`
  );

  res.status(statusCode).json(response);
});
