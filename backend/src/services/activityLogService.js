import ActivityLog from '../models/ActivityLog.js';

/**
 * Log an activity
 */
export const log = async ({
  user,
  action,
  entity,
  changes = null,
  metadata = {},
  ipAddress = null,
  userAgent = null,
}) => {
  return await ActivityLog.create({
    user,
    action,
    entity,
    changes,
    metadata: new Map(Object.entries(metadata)),
    ipAddress,
    userAgent,
  });
};

/**
 * Get activity log for an entity
 */
export const getEntityActivities = async (entityType, entityId, options = {}) => {
  const { page = 1, limit = 50 } = options;

  const query = {
    'entity.type': entityType,
    'entity.id': entityId,
  };

  const skip = (page - 1) * limit;

  const [activities, total] = await Promise.all([
    ActivityLog.find(query)
      .populate('user', 'fullName email avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    ActivityLog.countDocuments(query),
  ]);

  return {
    activities,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get user activities
 */
export const getUserActivities = async (userId, options = {}) => {
  const { page = 1, limit = 50 } = options;

  const skip = (page - 1) * limit;

  const [activities, total] = await Promise.all([
    ActivityLog.find({ user: userId })
      .populate('user', 'fullName email avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    ActivityLog.countDocuments({ user: userId }),
  ]);

  return {
    activities,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Cleanup old activity logs
 */
export const cleanupOldLogs = async (days = 90) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return await ActivityLog.deleteMany({
    createdAt: { $lt: cutoffDate },
  });
};

export default {
  log,
  getEntityActivities,
  getUserActivities,
  cleanupOldLogs,
};
