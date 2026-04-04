import mongoose from 'mongoose';
import BaseRepository from './baseRepository.js';
import Task from '../models/Task.js';
import { TASK_STATUS, FILTER_OPTIONS } from '../utils/constants.js';

class TaskRepository extends BaseRepository {
  constructor() {
    super(Task);
  }

  /**
   * Build query object from filters
   */
  buildQuery(filters, userId) {
    const query = { deletedAt: null };

    // Filter by user (creator or assignee) - PRIVATE MODE
    // Each user only sees their own tasks
    if (userId) {
      // Convert string userId to ObjectId
      query.createdBy = new mongoose.Types.ObjectId(userId);
    }

    // Project filter
    if (filters.project) {
      query.project = filters.project;
    }

    // Status filter (supports single or array)
    if (filters.status) {
      const statuses = Array.isArray(filters.status)
        ? filters.status
        : [filters.status];
      query.status = { $in: statuses };
    }

    // Priority filter
    if (filters.priority) {
      query.priority = filters.priority;
    }

    // Assignee filter
    if (filters.assignee) {
      query['assignees.user'] = filters.assignee;
    }

    // Creator filter
    if (filters.creator) {
      query.creator = filters.creator;
    }

    // Tags filter
    if (filters.tags) {
      const tagIds = Array.isArray(filters.tags) ? filters.tags : [filters.tags];
      query.tags = { $in: tagIds };
    }

    // Search by keyword
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    // Date range filters
    if (filters.dueDateFrom) {
      query.dueDate = { $gte: new Date(filters.dueDateFrom) };
    }
    if (filters.dueDateTo) {
      query.dueDate = { ...query.dueDate, $lte: new Date(filters.dueDateTo) };
    }

    // Overdue filter
    if (filters.isOverdue === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $ne: TASK_STATUS.DONE };
    }

    // Time-based filters (today, week, month) - based on dueDate, not createdAt
    if (filters.filter) {
      const dateRange = this.getDateRange(filters.filter);
      if (dateRange) {
        query.dueDate = dateRange;
      }
    }

    // Exclude soft-deleted
    query.deletedAt = null;

    return query;
  }

  /**
   * Get date range for predefined filters
   */
  getDateRange(filter) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (filter) {
      case FILTER_OPTIONS.TODAY:
        return { $gte: todayStart };

      case FILTER_OPTIONS.WEEK:
        // Today + 7 days
        const weekEnd = new Date(todayStart);
        weekEnd.setDate(weekEnd.getDate() + 7);
        return { $gte: todayStart, $lte: weekEnd };

      case FILTER_OPTIONS.MONTH:
        // Start of current month
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return { $gte: monthStart };

      case FILTER_OPTIONS.ALL:
        return null;

      default:
        return null;
    }
  }

  /**
   * Get tasks with statistics
   */
  async getTasksWithStats(query) {
    // Convert string ObjectIds to mongoose.Types.ObjectId for aggregation
    // (aggregate does NOT auto-cast like find does)
    const castQuery = { ...query };
    if (castQuery.createdBy && typeof castQuery.createdBy === 'string') {
      castQuery.createdBy = new mongoose.Types.ObjectId(castQuery.createdBy);
    }
    if (castQuery.project && typeof castQuery.project === 'string') {
      castQuery.project = new mongoose.Types.ObjectId(castQuery.project);
    }

    // ✅ Get status ObjectIds for aggregation
    const TaskStatus = (await import('../models/TaskStatus.js')).default;
    const statusMap = {};
    const allStatuses = await TaskStatus.find();
    allStatuses.forEach(s => {
      statusMap[s.name] = s._id;
    });

    const result = await Task.aggregate([
      { $match: castQuery },
      {
        $facet: {
          tasks: [{ $sort: { createdAt: -1 } }],
          activeCount: [
            { $match: { status: statusMap.TODO } }, // ✅ Use ObjectId
            { $count: 'count' },
          ],
          doingCount: [
            { $match: { status: statusMap.DOING } }, // ✅ Use ObjectId
            { $count: 'count' },
          ],
          doneCount: [
            { $match: { status: statusMap.DONE } }, // ✅ Use ObjectId
            { $count: 'count' },
          ],
          blockedCount: [
            { $match: { status: statusMap.BLOCKED } }, // ✅ Use ObjectId
            { $count: 'count' },
          ],
          overdueCount: [
            {
              $match: {
                dueDate: { $lt: new Date() },
                status: { $ne: statusMap.DONE }, // ✅ Use ObjectId
              },
            },
            { $count: 'count' },
          ],
        },
      },
    ]);

    // Populate status, priority, and project for each task
    const taskIds = result[0].tasks.map(t => t._id);
    const populatedTasks = await Task.find({ _id: { $in: taskIds } })
      .populate('status', 'name color description')
      .populate('priority', 'name color level')
      .populate('project', 'name description')
      .setOptions({ strictPopulate: false });

    // Maintain order from aggregation
    const orderedTasks = taskIds.map(id =>
      populatedTasks.find(t => t._id.toString() === id.toString())
    ).filter(t => t);

    // Return populated tasks
    return {
      tasks: orderedTasks,
      stats: {
        active: result[0].activeCount[0]?.count || 0,
        doing: result[0].doingCount[0]?.count || 0,
        done: result[0].doneCount[0]?.count || 0,
        blocked: result[0].blockedCount[0]?.count || 0,
        overdue: result[0].overdueCount[0]?.count || 0,
      },
    };
  }

  /**
   * Get task by ID with populated fields
   */
  async getTaskById(id) {
    return await this.model.findById(id)
      .populate('project', 'name description status')
      .populate('createdBy', 'fullName email avatar')
      .populate('assignees.user', 'fullName email avatar')
      .populate('status', 'name color description')
      .populate('priority', 'name color level')
      .setOptions({ strictPopulate: false });
  }

  /**
   * Add assignee to task
   */
  async addAssignee(taskId, userId, assignedBy) {
    return await this.model.findByIdAndUpdate(
      taskId,
      {
        $addToSet: {
          assignees: {
            user: userId,
            assignedBy,
          },
        },
      },
      { new: true }
    );
  }

  /**
   * Remove assignee from task
   */
  async removeAssignee(taskId, userId) {
    return await this.model.findByIdAndUpdate(
      taskId,
      {
        $pull: {
          assignees: { user: userId },
        },
      },
      { new: true }
    );
  }

  /**
   * Add attachment to task
   */
  async addAttachment(taskId, attachment) {
    return await this.model.findByIdAndUpdate(
      taskId,
      {
        $push: { attachments: attachment },
      },
      { new: true }
    );
  }

  /**
   * Remove attachment from task
   */
  async removeAttachment(taskId, attachmentId) {
    return await this.model.findByIdAndUpdate(
      taskId,
      {
        $pull: {
          attachments: { _id: attachmentId },
        },
      },
      { new: true }
    );
  }

  /**
   * Get overdue tasks
   */
  async getOverdueTasks() {
    // Find completed status IDs (any status containing "DONE" or "COMPLETED")
    const TaskStatus = mongoose.model('TaskStatus');
    const completedStatuses = await TaskStatus.find({
      name: { $in: ['DONE', 'COMPLETED', 'Completed', 'Done'] },
    }).select('_id');
    const completedStatusIds = completedStatuses.map((s) => s._id);

    const statusFilter =
      completedStatusIds.length > 0
        ? { $nin: completedStatusIds }
        : { $ne: null }; // fallback: no completed statuses to exclude

    return await this.model.find({
      dueDate: { $lt: new Date() },
      status: statusFilter,
      deletedAt: null,
    });
  }

  /**
   * Get tasks due soon (within next 24 hours)
   */
  async getTasksDueSoon(hours = 24) {
    const now = new Date();
    const soon = new Date(now.getTime() + hours * 60 * 60 * 1000);

    // Find completed status IDs
    const TaskStatus = mongoose.model('TaskStatus');
    const completedStatuses = await TaskStatus.find({
      name: { $in: ['DONE', 'COMPLETED', 'Completed', 'Done'] },
    }).select('_id');
    const completedStatusIds = completedStatuses.map((s) => s._id);

    const statusFilter =
      completedStatusIds.length > 0
        ? { $nin: completedStatusIds }
        : { $ne: null };

    return await this.model.find({
      dueDate: { $gte: now, $lte: soon },
      status: statusFilter,
      deletedAt: null,
    })
    .populate('project', 'name description')
    .populate('status', 'name color description')
    .populate('priority', 'name color level')
    .setOptions({ strictPopulate: false });
  }
}

export default new TaskRepository();
