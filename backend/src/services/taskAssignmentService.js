import taskAssignmentRepository from '../repositories/taskAssignmentRepository.js';
import taskRepository from '../repositories/taskRepository.js';
import AppError from '../utils/AppError.js';

/**
 * Assign a user to a task
 */
export const assignUserToTask = async (taskId, userId, currentUserId) => {
  // Check if task exists
  const task = await taskRepository.findById(taskId);
  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  // Check if user is already assigned
  const existingAssignment = await taskAssignmentRepository.model.findOne({
    task: taskId,
    user: userId,
  });

  if (existingAssignment) {
    throw AppError.conflict('User đã được gán vào task này');
  }

  // Create assignment
  const assignment = await taskAssignmentRepository.assignUser(
    taskId,
    userId,
    currentUserId
  );

  // Add to task's assignees array (for quick access)
  await taskRepository.model.findByIdAndUpdate(taskId, {
    $addToSet: {
      assignees: {
        user: userId,
        assignedAt: Date.now(),
      },
    },
  });

  return assignment;
};

/**
 * Remove user from task
 */
export const removeUserFromTask = async (taskId, userId) => {
  await taskAssignmentRepository.removeAssignment(taskId, userId);

  await taskRepository.model.findByIdAndUpdate(taskId, {
    $pull: {
      assignees: { user: userId },
    },
  });

  return { message: 'Gỡ user thành công' };
};

/**
 * Get assignments for a task
 */
export const getTaskAssignments = async (taskId) => {
  return await taskAssignmentRepository.findByTask(taskId);
};

/**
 * Get tasks assigned to a user
 */
export const getUserAssignments = async (userId) => {
  return await taskAssignmentRepository.findByUser(userId);
};

/**
 * Accept or decline assignment
 */
export const updateAssignmentStatus = async (assignmentId, status, userId) => {
  const assignment = await taskAssignmentRepository.findById(assignmentId);

  if (!assignment) {
    throw AppError.notFound('Assignment không tồn tại');
  }

  if (assignment.user._id.toString() !== userId.toString()) {
    throw AppError.forbidden('Bạn không có quyền cập nhật assignment này');
  }

  return await taskAssignmentRepository.updateStatus(assignmentId, status);
};
