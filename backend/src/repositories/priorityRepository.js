import BaseRepository from './baseRepository.js';
import Priority from '../models/Priority.js';

class PriorityRepository extends BaseRepository {
  constructor() {
    super(Priority);
  }

  async getAllPriorities() {
    return await this.model.find().sort('level');
  }

  async getPriorityByName(name) {
    return await this.model.findOne({ name });
  }
}

export default new PriorityRepository();
