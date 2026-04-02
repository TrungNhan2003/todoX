import BaseRepository from './baseRepository.js';
import Notification from '../models/Notification.js';

class NotificationRepository extends BaseRepository {
  constructor() {
    super(Notification);
  }

  /**
   * Get notifications for a user
   */
  async getUserNotifications(userId, options = {}) {
    const { page = 1, limit = 20, isRead = null } = options;

    const filter = { recipient: userId };
    if (isRead !== null) {
      filter.isRead = isRead;
    }

    return await this.findWithPagination(filter, {
      populate: [
        { path: 'actor', select: 'fullName avatar' },
        { path: 'recipient', select: 'fullName avatar' },
      ],
      sort: '-createdAt',
      page,
      limit,
    });
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId) {
    return await this.count({ recipient: userId, isRead: false });
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    return await this.update(notificationId, {
      isRead: true,
      readAt: Date.now(),
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId) {
    return await this.model.updateMany(
      { recipient: userId, isRead: false },
      {
        isRead: true,
        readAt: Date.now(),
      }
    );
  }

  /**
   * Create notification
   */
  async createNotification(data) {
    return await this.create(data);
  }

  /**
   * Create multiple notifications
   */
  async createManyNotifications(notifications) {
    return await this.model.insertMany(notifications);
  }

  /**
   * Delete old notifications (cleanup)
   */
  async deleteOldNotifications(days = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return await this.model.deleteMany({
      createdAt: { $lt: cutoffDate },
      isRead: true,
    });
  }
}

export default new NotificationRepository();
