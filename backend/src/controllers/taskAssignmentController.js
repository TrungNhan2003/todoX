import * as taskAssignmentService from '../services/taskAssignmentService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Assign user to task
 * POST /api/tasks/:taskId/assign
 */
export const assignUser = catchAsync(async (req, res) => {
  const { taskId } = req.params;
  const { userId } = req.body;

  const assignment = await taskAssignmentService.assignUserToTask(
    taskId,
    userId,
    req.user.id
  );

  const { statusCode, response } = ApiResponse.created(
    'Gán user thành công',
    assignment
  );

  res.status(statusCode).json(response);
});

/**
 * Remove user from task
 * DELETE /api/tasks/:taskId/assign/:userId
 */
export const removeUser = catchAsync(async (req, res) => {
  const { taskId, userId } = req.params;

  await taskAssignmentService.removeUserFromTask(taskId, userId);

  const { statusCode, response } = ApiResponse.ok('Gỡ user thành công');

  res.status(statusCode).json(response);
});

/**
 * Get task assignments
 * GET /api/tasks/:taskId/assignments
 */
export const getAssignments = catchAsync(async (req, res) => {
  const { taskId } = req.params;

  const assignments = await taskAssignmentService.getTaskAssignments(taskId);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách assignment thành công',
    assignments
  );

  res.status(statusCode).json(response);
});

/**
 * Get my assignments
 * GET /api/tasks/my-assignments
 */
export const getMyAssignments = catchAsync(async (req, res) => {
  const assignments = await taskAssignmentService.getUserAssignments(req.user.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách task được giao thành công',
    assignments
  );

  res.status(statusCode).json(response);
});

/**
 * Accept/Decline assignment
 * PATCH /api/assignments/:id/status
 */
export const updateAssignmentStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // ACCEPTED, DECLINED

  const assignment = await taskAssignmentService.updateAssignmentStatus(
    id,
    status,
    req.user.id
  );

  const { statusCode, response } = ApiResponse.ok(
    'Cập nhật assignment thành công',
    assignment
  );

  res.status(statusCode).json(response);
});
