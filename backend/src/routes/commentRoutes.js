import express from 'express';
import * as commentController from '../controllers/commentController.js';
import { authenticate } from '../middlewares/auth.js';
import {
  createCommentValidator,
  updateCommentValidator,
  getCommentsValidator,
} from '../validators/commentValidator.js';
import validate from '../middlewares/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/tasks/:taskId/comments', getCommentsValidator, validate, commentController.getTaskComments);
router.post('/tasks/:taskId/comments', createCommentValidator, validate, commentController.createComment);
router.put('/:id', updateCommentValidator, validate, commentController.updateComment);
router.delete('/:id', commentController.deleteComment);
router.get('/:id/replies', commentController.getCommentReplies);

export default router;
