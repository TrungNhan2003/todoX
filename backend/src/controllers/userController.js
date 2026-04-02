import * as authService from '../services/authService.js';
import userRepository from '../repositories/userRepository.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';
import AppError from '../utils/AppError.js';

/**
 * Search users
 * GET /api/users/search?q=keyword
 */
export const searchUsers = catchAsync(async (req, res) => {
  const { q = '', limit = 10 } = req.query;

  if (!q.trim()) {
    throw AppError.badRequest('Vui lòng nhập từ khóa tìm kiếm');
  }

  const users = await userRepository.searchUsers(q, parseInt(limit));

  const { statusCode, response } = ApiResponse.ok(
    'Tìm kiếm thành công',
    users
  );

  res.status(statusCode).json(response);
});

/**
 * Get user profile
 * GET /api/users/:id
 */
export const getUserProfile = catchAsync(async (req, res) => {
  const user = await authService.getCurrentUser(req.params.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy thông tin user thành công',
    user
  );

  res.status(statusCode).json(response);
});

/**
 * Delete user (soft delete)
 * DELETE /api/users/:id
 */
export const deleteUser = catchAsync(async (req, res) => {
  // Only admin or self can delete
  if (req.user.id !== req.params.id && req.user.role !== 'ADMIN') {
    throw AppError.forbidden('Bạn không có quyền xóa user này');
  }

  await userRepository.deleteUser(req.params.id);

  const { statusCode, response } = ApiResponse.ok('Xóa user thành công');

  res.status(statusCode).json(response);
});
