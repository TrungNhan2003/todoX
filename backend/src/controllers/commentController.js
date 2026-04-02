import * as commentService from '../services/commentService.js';
import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * Get task comments
 * GET /api/tasks/:taskId/comments?page=1&limit=20
 */
export const getTaskComments = catchAsync(async (req, res) => {
  const result = await commentService.getTaskComments(req.params.taskId, req.query);

  const { statusCode, response } = ApiResponse.paginated(
    'Lấy danh sách comment thành công',
    result.data,
    result.pagination
  );

  res.status(statusCode).json(response);
});

/**
 * Create comment
 * POST /api/tasks/:taskId/comments
 */
export const createComment = catchAsync(async (req, res) => {
  const { content, parentCommentId } = req.body;

  const comment = await commentService.createComment(
    req.params.taskId,
    content,
    req.user.id,
    parentCommentId
  );

  const { statusCode, response } = ApiResponse.created(
    'Thêm comment thành công',
    comment
  );

  res.status(statusCode).json(response);
});

/**
 * Update comment
 * PUT /api/comments/:id
 */
export const updateComment = catchAsync(async (req, res) => {
  const { content } = req.body;

  const comment = await commentService.updateComment(
    req.params.id,
    content,
    req.user.id
  );

  const { statusCode, response } = ApiResponse.ok(
    'Cập nhật comment thành công',
    comment
  );

  res.status(statusCode).json(response);
});

/**
 * Delete comment
 * DELETE /api/comments/:id
 */
export const deleteComment = catchAsync(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user.id);

  const { statusCode, response } = ApiResponse.ok('Xóa comment thành công');

  res.status(statusCode).json(response);
});

/**
 * Get comment replies
 * GET /api/comments/:id/replies
 */
export const getCommentReplies = catchAsync(async (req, res) => {
  const replies = await commentService.getCommentReplies(req.params.id);

  const { statusCode, response } = ApiResponse.ok(
    'Lấy danh sách reply thành công',
    replies
  );

  res.status(statusCode).json(response);
});
