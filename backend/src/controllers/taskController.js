import * as taskService from '../services/taskService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Create task
 * POST /api/tasks
 */
export const createTask = catchAsync(async (req, res) => {
  console.log('Create task request:', req.body);
  console.log('User:', req.user);
  
  try {
    const task = await taskService.createTask(req.body, req.user.id);

    const { statusCode, response } = ApiResponse.created(
      'Tạo task thành công',
      task
    );

    res.status(statusCode).json(response);
  } catch (error) {
    console.error('Create task error:', error);
    throw error;
  }
});

/**
 * Get all tasks with filters
 * GET /api/tasks?status=TODO,DOING&priority=HIGH&search=keyword&page=1&limit=10
 */
export const getTasks = catchAsync(async (req, res) => {
  const filters = req.query;

  const result = await taskService.getTasks(filters, req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách task thành công',
    result.tasks,
    result.pagination
  );

  res.status(statusCode).json(response);
});

/**
 * Get task by ID
 * GET /api/tasks/:id
 */
export const getTaskById = catchAsync(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy task thành công',
    task
  );

  res.status(statusCode).json(response);
});

/**
 * Update task
 * PUT /api/tasks/:id
 */
export const updateTask = catchAsync(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Cập nhật task thành công',
    task
  );

  res.status(statusCode).json(response);
});

/**
 * Delete task
 * DELETE /api/tasks/:id
 */
export const deleteTask = catchAsync(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user.id);

  const { statusCode, response } = ApiResponse.ok('Xóa task thành công');

  res.status(statusCode).json(response);
});

/**
 * Update task status
 * PATCH /api/tasks/:id/status
 */
export const updateTaskStatus = catchAsync(async (req, res) => {
  const { status } = req.body;

  const task = await taskService.updateTaskStatus(req.params.id, status, req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Cập nhật trạng thái thành công',
    task
  );

  res.status(statusCode).json(response);
});

/**
 * Assign task to users
 * POST /api/tasks/:id/assign
 */
export const assignTask = catchAsync(async (req, res) => {
  const { userIds } = req.body;

  const task = await taskService.assignTask(req.params.id, userIds, req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Gán task thành công',
    task
  );

  res.status(statusCode).json(response);
});

/**
 * Remove assignee from task
 * DELETE /api/tasks/:id/assign/:userId
 */
export const removeAssignee = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const task = await taskService.removeAssignee(req.params.id, userId, req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Gỡ assignee thành công',
    task
  );

  res.status(statusCode).json(response);
});

/**
 * Get task activity log
 * GET /api/tasks/:id/activity
 */
export const getTaskActivity = catchAsync(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;

  const activityLogService = await import('../services/activityLogService.js');
  
  const result = await activityLogService.getEntityActivities(
    'TASK',
    req.params.id,
    { page, limit }
  );

  const { statusCode, response } = ApiResponse.paginated(
    'Lấy lịch sử hoạt động thành công',
    result.activities,
    result.pagination
  );

  res.status(statusCode).json(response);
});
