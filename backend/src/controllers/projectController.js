import * as projectService from '../services/projectService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Create project
 * POST /api/projects
 */
export const createProject = catchAsync(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user.id);

  const { statusCode, response } = ApiResponse.created(
    'Tạo project thành công',
    project
  );

  res.status(statusCode).json(response);
});

/**
 * Get user projects
 * GET /api/projects?status=ACTIVE
 */
export const getProjects = catchAsync(async (req, res) => {
  const projects = await projectService.getUserProjects(req.user.id, req.query);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách project thành công',
    projects
  );

  res.status(statusCode).json(response);
});

/**
 * Get project by ID
 * GET /api/projects/:id
 */
export const getProjectById = catchAsync(async (req, res) => {
  const result = await projectService.getProjectWithStats(req.params.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy project thành công',
    result
  );

  res.status(statusCode).json(response);
});

/**
 * Update project
 * PUT /api/projects/:id
 */
export const updateProject = catchAsync(async (req, res) => {
  const project = await projectService.updateProject(
    req.params.id,
    req.body,
    req.user.id
  );

  const { statusCode, response } = ApiResponse.ok(
    'Cập nhật project thành công',
    project
  );

  res.status(statusCode).json(response);
});

/**
 * Delete project
 * DELETE /api/projects/:id
 */
export const deleteProject = catchAsync(async (req, res) => {
  await projectService.deleteProject(req.params.id, req.user.id);

  const { statusCode, response } = ApiResponse.ok('Xóa project thành công');

  res.status(statusCode).json(response);
});

/**
 * Add member to project
 * POST /api/projects/:id/members
 */
export const addMember = catchAsync(async (req, res) => {
  const { userId, role } = req.body;

  const project = await projectService.addMember(
    req.params.id,
    userId,
    role,
    req.user.id
  );

  const { statusCode, response } = ApiResponse.ok(
    'Thêm member thành công',
    project
  );

  res.status(statusCode).json(response);
});

/**
 * Remove member from project
 * DELETE /api/projects/:id/members/:userId
 */
export const removeMember = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const project = await projectService.removeMember(
    req.params.id,
    userId,
    req.user.id
  );

  const { statusCode, response } = ApiResponse.ok(
    'Xóa member thành công',
    project
  );

  res.status(statusCode).json(response);
});

/**
 * Archive project
 * POST /api/projects/:id/archive
 */
export const archiveProject = catchAsync(async (req, res) => {
  await projectService.archiveProject(req.params.id, req.user.id);

  const { statusCode, response } = ApiResponse.ok('Archive project thành công');

  res.status(statusCode).json(response);
});
