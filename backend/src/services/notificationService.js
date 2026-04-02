import notificationRepository from '../repositories/notificationRepository.js';
import AppError from '../utils/AppError.js';
import { NOTIFICATION_TYPES } from '../utils/constants.js';

/**
 * Create notification for multiple recipients
 */
export const createNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedEntity,
  actor,
  metadata,
}) => {
  const recipients = Array.isArray(recipient) ? recipient : [recipient];

  const notifications = recipients.map((recipientId) => ({
    recipient: recipientId,
    type,
    title,
    message,
    relatedEntity,
    actor,
    metadata,
  }));

  return await notificationRepository.createManyNotifications(notifications);
};

/**
 * Notify assignees about task assignment
 */
export const notifyAssignees = async ({ task, assignees, actor }) => {
  const notifications = assignees.map((a) => ({
    recipient: a.user,
    type: NOTIFICATION_TYPES.TASK_ASSIGNED,
    title: 'Bạn được giao task mới',
    message: `Task "${task.title}" đã được giao cho bạn`,
    relatedEntity: { type: 'TASK', id: task._id },
    actor,
    metadata: {
      taskTitle: task.title,
      taskStatus: task.status,
    },
  }));

  await notificationRepository.createManyNotifications(notifications);
};

/**
 * Notify about task update
 */
export const notifyTaskUpdate = async ({ task, actor, type }) => {
  const recipients = task.assignees
    ?.filter((a) => a.user.toString() !== actor.toString())
    .map((a) => a.user);

  if (!recipients || recipients.length === 0) return;

  const notifications = recipients.map((recipientId) => ({
    recipient: recipientId,
    type,
    title: 'Task được cập nhật',
    message: `Task "${task.title}" đã có thay đổi`,
    relatedEntity: { type: 'TASK', id: task._id },
    actor,
  }));

  await notificationRepository.createManyNotifications(notifications);
};

/**
 * Get user notifications
 */
export const getUserNotifications = async (userId, options = {}) => {
  return await notificationRepository.getUserNotifications(userId, options);
};

/**
 * Get unread count
 */
export const getUnreadCount = async (userId) => {
  return await notificationRepository.getUnreadCount(userId);
};

/**
 * Mark notification as read
 */
export const markAsRead = async (notificationId, userId) => {
  const notification = await notificationRepository.findById(notificationId);

  if (!notification) {
    throw AppError.notFound('Notification không tồn tại');
  }

  if (notification.recipient.toString() !== userId) {
    throw AppError.forbidden('Bạn không có quyền đánh dấu notification này');
  }

  await notificationRepository.markAsRead(notificationId);

  return { message: 'Đã đánh dấu đã đọc' };
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (userId) => {
  await notificationRepository.markAllAsRead(userId);
  return { message: 'Đã đánh dấu tất cả là đã đọc' };
};

/**
 * Delete old notifications
 */
export const cleanupOldNotifications = async (days = 30) => {
  return await notificationRepository.deleteOldNotifications(days);
};

/**
 * Send overdue notification
 */
export const notifyOverdueTasks = async (tasks) => {
  for (const task of tasks) {
    const recipients = [task.createdBy];
    task.assignees?.forEach((a) => {
      if (!recipients.find((r) => r._id.toString() === a.user._id.toString())) {
        recipients.push(a.user);
      }
    });

    const notifications = recipients.map((recipient) => ({
      recipient: recipient._id,
      type: NOTIFICATION_TYPES.TASK_OVERDUE,
      title: 'Task đã quá hạn',
      message: `Task "${task.title}" đã quá hạn hoàn thành`,
      relatedEntity: { type: 'TASK', id: task._id },
      metadata: {
        dueDate: task.dueDate,
        daysOverdue: Math.floor((new Date() - new Date(task.dueDate)) / (1000 * 60 * 60 * 24)),
      },
    }));

    await notificationRepository.createManyNotifications(notifications);
  }
};

/**
 * Send due soon notification
 */
export const notifyTasksDueSoon = async (tasks) => {
  for (const task of tasks) {
    const recipients = [task.createdBy];
    task.assignees?.forEach((a) => {
      if (!recipients.find((r) => r._id.toString() === a.user._id.toString())) {
        recipients.push(a.user);
      }
    });

    const notifications = recipients.map((recipient) => ({
      recipient: recipient._id,
      type: NOTIFICATION_TYPES.TASK_DUE_SOON,
      title: 'Task sắp đến hạn',
      message: `Task "${task.title}" sẽ đến hạn trong vòng 24h`,
      relatedEntity: { type: 'TASK', id: task._id },
      metadata: {
        dueDate: task.dueDate,
      },
    }));

    await notificationRepository.createManyNotifications(notifications);
  }
};

export default {
  createNotification,
  notifyAssignees,
  notifyTaskUpdate,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  cleanupOldNotifications,
  notifyOverdueTasks,
  notifyTasksDueSoon,
};
