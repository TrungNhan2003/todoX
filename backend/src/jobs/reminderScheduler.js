import cron from 'node-cron';
import * as taskService from '../services/taskService.js';
import * as notificationService from '../services/notificationService.js';
import { logger } from '../utils/logger.js';

/**
 * Check for overdue tasks every hour
 * Sends notification to assignees and creator
 */
export const startOverdueChecker = () => {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    try {
      logger.info('Running overdue task checker...');

      const overdueTasks = await taskService.getOverdueTasks();

      if (overdueTasks.length > 0) {
        await notificationService.notifyOverdueTasks(overdueTasks);
        logger.info(`Sent ${overdueTasks.length} overdue notifications`);
      }
    } catch (error) {
      logger.error('Error in overdue checker:', error);
    }
  });

  logger.info('Overdue checker scheduled');
};

/**
 * Check for tasks due soon (within 24 hours)
 * Runs every 6 hours
 */
export const startDueSoonChecker = () => {
  // Run every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    try {
      logger.info('Running due soon checker...');

      const dueSoonTasks = await taskService.getTasksDueSoon(24);

      if (dueSoonTasks.length > 0) {
        await notificationService.notifyTasksDueSoon(dueSoonTasks);
        logger.info(`Sent ${dueSoonTasks.length} due soon notifications`);
      }
    } catch (error) {
      logger.error('Error in due soon checker:', error);
    }
  });

  logger.info('Due soon checker scheduled');
};

/**
 * Cleanup old notifications
 * Runs daily at 2 AM
 */
export const startNotificationCleanup = () => {
  // Run daily at 2 AM
  cron.schedule('0 2 * * *', async () => {
    try {
      logger.info('Running notification cleanup...');

      await notificationService.cleanupOldNotifications(30);

      logger.info('Notification cleanup completed');
    } catch (error) {
      logger.error('Error in notification cleanup:', error);
    }
  });

  logger.info('Notification cleanup scheduled');
};

/**
 * Cleanup old activity logs
 * Runs weekly on Sunday at 3 AM
 */
export const startActivityLogCleanup = () => {
  // Run weekly on Sunday at 3 AM
  cron.schedule('0 3 * * 0', async () => {
    try {
      logger.info('Running activity log cleanup...');

      const activityLogService = await import('../services/activityLogService.js');
      await activityLogService.cleanupOldLogs(90);

      logger.info('Activity log cleanup completed');
    } catch (error) {
      logger.error('Error in activity log cleanup:', error);
    }
  });

  logger.info('Activity log cleanup scheduled');
};

/**
 * Start all scheduled jobs
 */
export const startAllJobs = () => {
  startOverdueChecker();
  startDueSoonChecker();
  startNotificationCleanup();
  startActivityLogCleanup();

  logger.info('All scheduled jobs started');
};

export default startAllJobs;
