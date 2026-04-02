import BaseRepository from './baseRepository.js';
import TaskStatus from '../models/TaskStatus.js';

class TaskStatusRepository extends BaseRepository {
  constructor() {
    super(TaskStatus);
  }

  async getDefaultStatus() {
    return await this.model.findOne({ isDefault: true });
  }

  async getAllStatuses() {
    return await this.model.find().sort('order');
  }
}

export default new TaskStatusRepository();
