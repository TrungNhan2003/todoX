import * as priorityService from '../services/priorityService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Get all priorities
 * GET /api/priorities
 */
export const getAllPriorities = catchAsync(async (req, res) => {
  const priorities = await priorityService.getAllPriorities();

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách priority thành công',
    priorities
  );

  res.status(statusCode).json(response);
});

/**
 * Initialize default priorities (for setup)
 * POST /api/priorities/init
 */
export const initializePriorities = catchAsync(async (req, res) => {
  await priorityService.initializeDefaultPriorities();

  const { statusCode, response } = ApiResponse.ok(
    'Khởi tạo priorities thành công'
  );

  res.status(statusCode).json(response);
});
