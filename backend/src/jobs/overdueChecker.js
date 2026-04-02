import cron from 'node-cron';
import Task from '../models/Task.js';
import { logger } from '../utils/logger.js';

/**
 * Update task status based on due date
 * Auto-complete tasks that are past due date with no activity
 * This is optional and can be customized based on business rules
 */
export const startAutoStatusUpdater = () => {
  // Run daily at 1 AM
  cron.schedule('0 1 * * *', async () => {
    try {
      logger.info('Running auto status updater...');

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Find tasks that are overdue by more than 30 days and still TODO
      const staleTasks = await Task.find({
        status: 'TODO',
        dueDate: { $lt: thirtyDaysAgo },
        deletedAt: null,
      });

      if (staleTasks.length > 0) {
        logger.info(`Found ${staleTasks.length} stale tasks`);
        // Optionally archive or flag these tasks
        // For now, just log them
      }
    } catch (error) {
      logger.error('Error in auto status updater:', error);
    }
  });

  logger.info('Auto status updater scheduled');
};

export default startAutoStatusUpdater;
