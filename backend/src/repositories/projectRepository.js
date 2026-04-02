import BaseRepository from './baseRepository.js';
import Project from '../models/Project.js';
import { PROJECT_STATUS } from '../utils/constants.js';

class ProjectRepository extends BaseRepository {
  constructor() {
    super(Project);
  }

  /**
   * Get projects by user (owner or member)
   */
  async getUserProjects(userId) {
    return await this.model.find({
      deletedAt: null,
      $or: [
        { owner: userId },
        { 'members.user': userId },
      ],
    });
  }

  /**
   * Get project by ID with members
   */
  async getProjectById(id) {
    return await this.findById(id, {
      populate: [
        { path: 'owner', select: 'fullName email avatar' },
        { path: 'members.user', select: 'fullName email avatar' },
      ],
    });
  }

  /**
   * Add member to project
   */
  async addMember(projectId, userId, role = 'MEMBER') {
    return await this.model.findByIdAndUpdate(
      projectId,
      {
        $addToSet: {
          members: {
            user: userId,
            role,
          },
        },
      },
      { new: true }
    );
  }

  /**
   * Remove member from project
   */
  async removeMember(projectId, userId) {
    return await this.model.findByIdAndUpdate(
      projectId,
      {
        $pull: {
          members: { user: userId },
        },
      },
      { new: true }
    );
  }

  /**
   * Check if user is member of project
   */
  async isMember(projectId, userId) {
    const project = await this.model.findOne({
      _id: projectId,
      deletedAt: null,
      $or: [
        { owner: userId },
        { 'members.user': userId },
      ],
    });
    return project !== null;
  }

  /**
   * Get project stats
   */
  async getProjectStats(projectId) {
    const Task = (await import('../models/Task.js')).default;

    const stats = await Task.aggregate([
      {
        $match: {
          project: new this.model.schema.Types.ObjectId(projectId),
          deletedAt: null,
        },
      },
      {
        $facet: {
          total: [{ $count: 'count' }],
          todo: [
            { $match: { status: 'TODO' } },
            { $count: 'count' },
          ],
          doing: [
            { $match: { status: 'DOING' } },
            { $count: 'count' },
          ],
          done: [
            { $match: { status: 'DONE' } },
            { $count: 'count' },
          ],
          blocked: [
            { $match: { status: 'BLOCKED' } },
            { $count: 'count' },
          ],
        },
      },
    ]);

    return {
      total: stats[0].total[0]?.count || 0,
      todo: stats[0].todo[0]?.count || 0,
      doing: stats[0].doing[0]?.count || 0,
      done: stats[0].done[0]?.count || 0,
      blocked: stats[0].blocked[0]?.count || 0,
    };
  }

  /**
   * Archive project
   */
  async archiveProject(projectId) {
    return await this.update(projectId, {
      status: PROJECT_STATUS.ARCHIVED,
    });
  }
}

export default new ProjectRepository();
