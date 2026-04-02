import taskRepository from '../repositories/taskRepository.js';
import taskStatusRepository from '../repositories/taskStatusRepository.js';
import AppError from '../utils/AppError.js';

/**
 * Update task status
 */
export const updateTaskStatus = async (taskId, statusId, userId) => {
  console.log('=== updateTaskStatus ===');
  console.log('Task ID:', taskId);
  console.log('Status ID:', statusId);
  console.log('User ID:', userId);

  // Check if status exists
  const status = await taskStatusRepository.findById(statusId);
  if (!status) {
    console.error('Status not found:', statusId);
    throw AppError.notFound('Status không tồn tại');
  }

  console.log('Status found:', status.name);

  // Check if task exists
  const task = await taskRepository.findById(taskId);
  if (!task) {
    console.error('Task not found:', taskId);
    throw AppError.notFound('Task không tồn tại');
  }

  console.log('Task found:', task.title, 'Current status:', task.status);

  // ✅ Authorization check - verify user has permission
  const isCreator = task.createdBy.toString() === userId;
  const isAssignee = task.assignees?.some(a => a.user.toString() === userId);
  
  if (!isCreator && !isAssignee) {
    console.error('User not authorized:', userId);
    throw AppError.forbidden('Bạn không có quyền cập nhật task này');
  }

  console.log('User authorized:', isCreator ? 'creator' : 'assignee');

  // Update task status
  console.log('Updating task status to:', statusId);
  const updatedTask = await taskRepository.update(taskId, {
    status: statusId,
    completedAt: status.name === 'DONE' ? Date.now() : null,
  });

  console.log('Updated task status:', updatedTask.status);
  console.log('Updated task updatedAt:', updatedTask.updatedAt);

  return updatedTask;
};

/**
 * Get all task statuses
 */
export const getAllStatuses = async () => {
  return await taskStatusRepository.getAllStatuses();
};

/**
 * Initialize default statuses (call once on setup)
 */
export const initializeDefaultStatuses = async () => {
  const defaultStatuses = [
    { name: 'TODO', description: 'Chưa bắt đầu', color: '#6B7280', order: 1, isDefault: true },
    { name: 'DOING', description: 'Đang làm', color: '#3B82F6', order: 2 },
    { name: 'REVIEW', description: 'Đang review', color: '#F59E0B', order: 3 },
    { name: 'DONE', description: 'Hoàn thành', color: '#10B981', order: 4 },
    { name: 'BLOCKED', description: 'Bị chặn', color: '#EF4444', order: 5 },
  ];

  for (const statusData of defaultStatuses) {
    const existing = await taskStatusRepository.model.findOne({ name: statusData.name });
    if (!existing) {
      await taskStatusRepository.create(statusData);
    }
  }
};
