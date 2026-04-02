import * as taskStatusService from '../services/taskStatusService.js';
import * as taskService from '../services/taskService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Update task status
 * PATCH /api/tasks/:id/status
 */
export const updateTaskStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { statusId } = req.body;

  const task = await taskStatusService.updateTaskStatus(id, statusId, req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Cập nhật status thành công',
    task
  );

  res.status(statusCode).json(response);
});

/**
 * Get all statuses
 * GET /api/task-statuses
 */
export const getAllStatuses = catchAsync(async (req, res) => {
  const statuses = await taskStatusService.getAllStatuses();

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách status thành công',
    statuses
  );

  res.status(statusCode).json(response);
});

/**
 * Initialize default statuses (for setup)
 * POST /api/task-statuses/init
 */
export const initializeStatuses = catchAsync(async (req, res) => {
  await taskStatusService.initializeDefaultStatuses();

  const { statusCode, response } = ApiResponse.ok(
    'Khởi tạo statuses thành công'
  );

  res.status(statusCode).json(response);
});
