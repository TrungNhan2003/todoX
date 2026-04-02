import commentRepository from '../repositories/commentRepository.js';
import taskRepository from '../repositories/taskRepository.js';
import notificationService from './notificationService.js';
import activityLogService from './activityLogService.js';
import AppError from '../utils/AppError.js';
import { ACTIVITY_ACTIONS, ENTITY_TYPES, NOTIFICATION_TYPES } from '../utils/constants.js';

/**
 * Get comments for a task
 */
export const getTaskComments = async (taskId, options = {}) => {
  return await commentRepository.getTaskComments(taskId, options);
};

/**
 * Create a comment
 */
export const createComment = async (taskId, content, authorId, parentCommentId = null) => {
  // Verify task exists
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  // Create comment
  const commentData = {
    content,
    task: taskId,
    author: authorId,
  };

  if (parentCommentId) {
    commentData.parentComment = parentCommentId;
  }

  const comment = await commentRepository.create(commentData);

  // Log activity
  await activityLogService.log({
    user: authorId,
    action: ACTIVITY_ACTIONS.COMMENT,
    entity: { type: ENTITY_TYPES.COMMENT, id: comment._id },
    metadata: { taskId, content: content.substring(0, 100) },
  });

  // Notify task createdBy and assignees (except author)
  const recipients = new Set();
  
  if (task.createdBy._id.toString() !== authorId) {
    recipients.add(task.createdBy._id.toString());
  }

  task.assignees?.forEach((a) => {
    if (a.user._id.toString() !== authorId) {
      recipients.add(a.user._id.toString());
    }
  });

  if (recipients.size > 0) {
    await notificationService.createNotification({
      recipient: Array.from(recipients),
      type: NOTIFICATION_TYPES.TASK_COMMENTED,
      title: 'Comment mới trong task',
      message: content.substring(0, 200),
      relatedEntity: { type: 'TASK', id: taskId },
      actor: authorId,
    });
  }

  // Populate and return
  return await commentRepository.getCommentById(comment._id);
};

/**
 * Update comment
 */
export const updateComment = async (commentId, content, userId) => {
  const comment = await commentRepository.getCommentById(commentId);

  if (!comment) {
    throw AppError.notFound('Comment không tồn tại');
  }

  // Check ownership
  if (comment.author._id.toString() !== userId) {
    throw AppError.forbidden('Bạn không có quyền sửa comment này');
  }

  // Update (edited flag is set by model hook)
  const updatedComment = await commentRepository.update(commentId, { content });

  return updatedComment;
};

/**
 * Delete comment (soft delete)
 */
export const deleteComment = async (commentId, userId) => {
  const comment = await commentRepository.getCommentById(commentId);

  if (!comment) {
    throw AppError.notFound('Comment không tồn tại');
  }

  // Check ownership or admin
  if (comment.author._id.toString() !== userId) {
    throw AppError.forbidden('Bạn không có quyền xóa comment này');
  }

  await commentRepository.softDelete(commentId);

  return { message: 'Xóa comment thành công' };
};

/**
 * Get comment replies
 */
export const getCommentReplies = async (parentCommentId) => {
  return await commentRepository.getReplies(parentCommentId);
};
