import BaseRepository from './baseRepository.js';
import TaskAssignment from '../models/TaskAssignment.js';

class TaskAssignmentRepository extends BaseRepository {
  constructor() {
    super(TaskAssignment);
  }

  async findByTask(taskId) {
    return await this.model
      .find({ task: taskId })
      .populate('user', 'fullName email avatar')
      .populate('assignedBy', 'fullName email');
  }

  async findByUser(userId) {
    return await this.model
      .find({ user: userId, status: { $ne: 'DECLINED' } })
      .populate('task', 'title status');
  }

  async assignUser(taskId, userId, assignedBy, role = 'ASSIGNEE') {
    const assignment = await this.model.create({
      task: taskId,
      user: userId,
      assignedBy,
      role,
    });

    return await assignment.populate('user', 'fullName email avatar');
  }

  async updateStatus(assignmentId, status) {
    const updateData = { status };
    if (status === 'ACCEPTED') {
      updateData.acceptedAt = Date.now();
    } else if (status === 'COMPLETED') {
      updateData.completedAt = Date.now();
    }

    return await this.model.findByIdAndUpdate(assignmentId, updateData, {
      new: true,
    });
  }

  async removeAssignment(taskId, userId) {
    return await this.model.deleteOne({ task: taskId, user: userId });
  }
}

export default new TaskAssignmentRepository();
