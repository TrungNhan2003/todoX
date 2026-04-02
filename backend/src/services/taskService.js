import taskRepository from '../repositories/taskRepository.js';
import projectRepository from '../repositories/projectRepository.js';
import notificationService from './notificationService.js';
import activityLogService from './activityLogService.js';
import AppError from '../utils/AppError.js';
import { TASK_STATUS, NOTIFICATION_TYPES, ACTIVITY_ACTIONS, ENTITY_TYPES } from '../utils/constants.js';

/**
 * Create a new task
 */
export const createTask = async (taskData, userId) => {
  const { project: projectId, assignees, tags, dueDate, isPriority, status, ...rest } = taskData;

  console.log('Creating task:', { projectId, userId, isPriority, dueDate });

  // Verify project exists and user is member
  try {
    const project = await projectRepository.getProjectById(projectId);

    if (!project) {
      console.error('Project not found:', projectId);
      throw AppError.notFound('Project không tồn tại');
    }

    console.log('Project found:', project.name);
  } catch (error) {
    console.error('Error getting project:', error);
    throw error;
  }

  // For demo: Skip permission check (allow any user to create tasks)
  // Uncomment below for production:
  /*
  const isOwner = project.owner._id.toString() === userId;
  const isMember = project.members.some((m) => m.user._id.toString() === userId);

  if (!isOwner && !isMember) {
    throw AppError.forbidden('Bạn không có quyền tạo task trong project này');
  }
  */

  // Get default status (TODO)
  const TaskStatus = (await import('../models/TaskStatus.js')).default;
  let statusId = status;
  if (!statusId) {
    const todoStatus = await TaskStatus.findOne({ name: 'TODO' });
    statusId = todoStatus?._id;
  }

  // Get priority based on toggle
  const Priority = (await import('../models/Priority.js')).default;
  let priorityId = null;
  if (isPriority) {
    // Get HIGH priority
    const highPriority = await Priority.findOne({ name: 'HIGH' });
    priorityId = highPriority?._id;
  }
  
  if (!priorityId) {
    // Get MEDIUM priority (default)
    const mediumPriority = await Priority.findOne({ name: 'MEDIUM' });
    priorityId = mediumPriority?._id;
  }

  // Parse dueDate if provided
  let parsedDueDate = null;
  if (dueDate) {
    parsedDueDate = new Date(dueDate);
  }

  // Create task
  const task = await taskRepository.create({
    ...rest,
    title: rest.title,
    description: rest.description,
    project: projectId,
    createdBy: userId,  // Use createdBy instead of creator
    status: statusId,
    priority: priorityId,
    dueDate: parsedDueDate,
    assignees: assignees?.map((a) => ({
      user: a.user,
      assignedBy: userId,
    })),
    tags,
  });

  // Log activity
  await activityLogService.log({
    user: userId,
    action: ACTIVITY_ACTIONS.CREATE,
    entity: { type: ENTITY_TYPES.TASK, id: task._id },
    metadata: { title: task.title },
  });

  // Notify assignees
  if (assignees?.length > 0) {
    await notificationService.notifyAssignees({
      task,
      assignees,
      actor: userId,
    });
  }

  return await taskRepository.getTaskById(task._id);
};

/**
 * Get tasks with filters and pagination
 */
export const getTasks = async (filters, userId) => {
  console.log('getTasks called with:', { filters, userId });
  
  // Build query
  const query = taskRepository.buildQuery(filters, userId);
  
  console.log('Query built:', JSON.stringify(query, null, 2));

  // Get tasks with stats
  const { tasks, stats } = await taskRepository.getTasksWithStats(query);
  
  console.log('Tasks found:', tasks.length);

  return {
    tasks,
    stats,
    pagination: {
      total: tasks.length,
    },
  };
};

/**
 * Get task by ID
 */
export const getTaskById = async (taskId) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  return task;
};

/**
 * Update task
 */
export const updateTask = async (taskId, updateData, userId) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  // Check permission
  const project = await projectRepository.getProjectById(task.project._id);
  const isOwner = project.owner._id.toString() === userId;
  const isMember = project.members.some((m) => m.user._id.toString() === userId);

  if (!isOwner && !isMember) {
    throw AppError.forbidden('Bạn không có quyền sửa task này');
  }

  // Handle priority toggle
  const finalUpdateData = { ...updateData };
  if (updateData.isPriority !== undefined) {
    const Priority = (await import('../models/Priority.js')).default;
    const priority = await Priority.findOne({ 
      name: updateData.isPriority ? 'HIGH' : 'MEDIUM' 
    });
    if (priority) {
      finalUpdateData.priority = priority._id;
    }
    delete finalUpdateData.isPriority;
  }

  // Track changes for activity log
  const changesToLog = [];
  for (const [key, value] of Object.entries(finalUpdateData)) {
    if (key !== '_id' && task[key] !== value && value !== undefined) {
      changesToLog.push({
        field: key,
        oldValue: task[key],
        newValue: value,
      });
    }
  }

  // Update task
  const updatedTask = await taskRepository.update(taskId, finalUpdateData);

  // Log activities
  for (const change of changesToLog) {
    if (change.field === 'status') {
      await activityLogService.log({
        user: userId,
        action: ACTIVITY_ACTIONS.STATUS_CHANGE,
        entity: { type: ENTITY_TYPES.TASK, id: taskId },
        changes: change,
      });
    } else if (change.field === 'priority') {
      await activityLogService.log({
        user: userId,
        action: ACTIVITY_ACTIONS.PRIORITY_CHANGE,
        entity: { type: ENTITY_TYPES.TASK, id: taskId },
        changes: change,
      });
    } else {
      await activityLogService.log({
        user: userId,
        action: ACTIVITY_ACTIONS.UPDATE,
        entity: { type: ENTITY_TYPES.TASK, id: taskId },
        changes: change,
      });
    }
  }

  // Notify assignees about status change
  if (updateData.status && task.assignees?.length > 0) {
    await notificationService.notifyTaskUpdate({
      task: updatedTask,
      actor: userId,
      type: NOTIFICATION_TYPES.TASK_UPDATED,
    });
  }

  return await taskRepository.getTaskById(taskId);
};

/**
 * Delete task (soft delete)
 */
export const deleteTask = async (taskId, userId) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  // Check permission
  const project = await projectRepository.getProjectById(task.project._id);
  const isOwner = project.owner._id.toString() === userId;

  if (!isOwner) {
    throw AppError.forbidden('Bạn không có quyền xóa task này');
  }

  // Soft delete
  await taskRepository.softDelete(taskId);

  // Log activity
  await activityLogService.log({
    user: userId,
    action: ACTIVITY_ACTIONS.DELETE,
    entity: { type: ENTITY_TYPES.TASK, id: taskId },
    metadata: { title: task.title },
  });

  return { message: 'Xóa task thành công' };
};

/**
 * Assign user to task
 */
export const assignTask = async (taskId, userIds, currentUserId) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  // Check permission
  const project = await projectRepository.getProjectById(task.project._id);
  const isOwner = project.owner._id.toString() === currentUserId;
  const isLead = project.members.some(
    (m) => m.user._id.toString() === currentUserId && m.role === 'LEAD'
  );

  if (!isOwner && !isLead) {
    throw AppError.forbidden('Bạn không có quyền gán task này');
  }

  // Add assignees
  for (const userId of userIds) {
    await taskRepository.addAssignee(taskId, userId, currentUserId);
  }

  // Log activity
  await activityLogService.log({
    user: currentUserId,
    action: ACTIVITY_ACTIONS.ASSIGN,
    entity: { type: ENTITY_TYPES.TASK, id: taskId },
    metadata: { assignees: userIds },
  });

  // Notify assignees
  await notificationService.notifyAssignees({
    task,
    assignees: userIds.map((id) => ({ user: id })),
    actor: currentUserId,
  });

  return await taskRepository.getTaskById(taskId);
};

/**
 * Remove assignee from task
 */
export const removeAssignee = async (taskId, userIdToRemove, currentUserId) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw AppError.notFound('Task không tồn tại');
  }

  // Check permission
  const project = await projectRepository.getProjectById(task.project._id);
  const isOwner = project.owner._id.toString() === currentUserId;

  if (!isOwner && currentUserId !== userIdToRemove) {
    throw AppError.forbidden('Bạn không có quyền gỡ assignee này');
  }

  await taskRepository.removeAssignee(taskId, userIdToRemove);

  // Log activity
  await activityLogService.log({
    user: currentUserId,
    action: ACTIVITY_ACTIONS.UNASSIGN,
    entity: { type: ENTITY_TYPES.TASK, id: taskId },
    metadata: { removedUser: userIdToRemove },
  });

  return await taskRepository.getTaskById(taskId);
};

/**
 * Update task status
 */
export const updateTaskStatus = async (taskId, status, userId) => {
  return await updateTask(taskId, { status }, userId);
};

/**
 * Get overdue tasks
 */
export const getOverdueTasks = async () => {
  return await taskRepository.getOverdueTasks();
};

/**
 * Get tasks due soon
 */
export const getTasksDueSoon = async (hours = 24) => {
  return await taskRepository.getTasksDueSoon(hours);
};
