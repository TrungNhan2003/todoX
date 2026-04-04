import BaseRepository from './baseRepository.js';
import User from '../models/User.js';

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  /**
   * Find user by email (excluding deleted)
   */
  async findByEmail(email) {
    return await this.findOne({ email, deletedAt: null });
  }

  /**
   * Find user by email with password (for auth)
   */
  async findByEmailWithPassword(email) {
    return await this.model
      .findOne({ email, deletedAt: null })
      .select('+password');
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId) {
    return await this.findById(userId, {
      select: '-password',
    });
  }

  /**
   * Search users by name or email
   */
  async searchUsers(query, limit = 10) {
    return await this.model.find({
      $or: [
        { fullName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
      deletedAt: null,
      isActive: true,
    })
      .select('fullName email avatar role')
      .limit(limit);
  }

  /**
   * Update last login timestamp
   */
  async updateLastLogin(userId) {
    return await this.update(userId, { lastLoginAt: Date.now() });
  }

  /**
   * Soft delete user
   */
  async deleteUser(userId) {
    return await this.model.findByIdAndUpdate(
      userId,
      {
        deletedAt: Date.now(),
        isActive: false,
      },
      { new: true }
    );
  }

  /**
   * Find user by custom query
   */
  async findByQuery(filter) {
    // Always exclude deleted users unless explicitly querying them
    if (filter.deletedAt === undefined) {
      filter.deletedAt = null;
    }
    return await this.model.findOne(filter);
  }
}

export default new UserRepository();
