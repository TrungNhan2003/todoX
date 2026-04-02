import * as notificationService from '../services/notificationService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Get user notifications
 * GET /api/notifications?isRead=false&page=1&limit=20
 */
export const getNotifications = catchAsync(async (req, res) => {
  const result = await notificationService.getUserNotifications(
    req.user.id,
    req.query
  );

  const { statusCode, response } = ApiResponse.paginated(
    'Lấy danh sách notification thành công',
    result.data,
    result.pagination
  );

  res.status(statusCode).json(response);
});

/**
 * Get unread count
 * GET /api/notifications/unread-count
 */
export const getUnreadCount = catchAsync(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy số lượng unread thành công',
    { count }
  );

  res.status(statusCode).json(response);
});

/**
 * Mark notification as read
 * PATCH /api/notifications/:id/read
 */
export const markAsRead = catchAsync(async (req, res) => {
  await notificationService.markAsRead(req.params.id, req.user.id);

  const { statusCode, response } = ApiResponse.ok('Đã đánh dấu đã đọc');

  res.status(statusCode).json(response);
});

/**
 * Mark all notifications as read
 * POST /api/notifications/mark-all-read
 */
export const markAllAsRead = catchAsync(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);

  const { statusCode, response } = ApiResponse.ok('Đã đánh dấu tất cả là đã đọc');

  res.status(statusCode).json(response);
});
