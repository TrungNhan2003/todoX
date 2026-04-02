import * as authService from '../services/authService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Register new user
 * POST /api/auth/register
 */
export const register = catchAsync(async (req, res) => {
  const { email, password, fullName } = req.body;

  const result = await authService.register(email, password, fullName);

  const { statusCode, response } = ApiResponse.created(
    'Đăng ký thành công',
    result
  );

  res.status(statusCode).json(response);
});

/**
 * Login user
 * POST /api/auth/login
 */
export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login(email, password);

  const { statusCode, response } = ApiResponse.ok('Đăng nhập thành công', result);

  res.status(statusCode).json(response);
});

/**
 * Get current user
 * GET /api/auth/me
 */
export const getCurrentUser = catchAsync(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  const { statusCode, response } = ApiResponse.ok('Lấy thông tin thành công', user);

  res.status(statusCode).json(response);
});

/**
 * Change password
 * PUT /api/auth/change-password
 */
export const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  await authService.changePassword(req.user.id, currentPassword, newPassword);

  const { statusCode, response } = ApiResponse.ok('Đổi mật khẩu thành công');

  res.status(statusCode).json(response);
});
