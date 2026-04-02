import BaseRepository from './baseRepository.js';
import Comment from '../models/Comment.js';

class CommentRepository extends BaseRepository {
  constructor() {
    super(Comment);
  }

  /**
   * Get comments for a task
   */
  async getTaskComments(taskId, options = {}) {
    const { page = 1, limit = 20 } = options;

    return await this.findWithPagination(
      { task: taskId, deletedAt: null, parentComment: null },
      {
        populate: [
          { path: 'author', select: 'fullName email avatar' },
          { path: 'parentComment', select: 'content author' },
        ],
        sort: '-createdAt',
        page,
        limit,
      }
    );
  }

  /**
   * Get comment by ID with populated fields
   */
  async getCommentById(id) {
    return await this.findById(id, {
      populate: [
        { path: 'author', select: 'fullName email avatar' },
        { path: 'parentComment', select: 'content author' },
      ],
    });
  }

  /**
   * Add mention to comment
   */
  async addMention(commentId, userId) {
    return await this.model.findByIdAndUpdate(
      commentId,
      {
        $addToSet: { mentions: userId },
      },
      { new: true }
    );
  }

  /**
   * Get replies to a comment
   */
  async getReplies(parentCommentId) {
    return await this.model.find({
      parentComment: parentCommentId,
      deletedAt: null,
    })
      .populate('author', 'fullName email avatar')
      .sort('createdAt');
  }
}

export default new CommentRepository();
