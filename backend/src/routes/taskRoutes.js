import express from 'express';
import * as taskController from '../controllers/taskController.js';
import * as taskStatusController from '../controllers/taskStatusController.js';
import { authenticate } from '../middlewares/auth.js';
import {
  createTaskValidator,
  updateTaskValidator,
  getTasksValidator,
  assignTaskValidator,
} from '../validators/taskValidator.js';
import validate from '../middlewares/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', getTasksValidator, validate, taskController.getTasks);
router.post('/', createTaskValidator, validate, taskController.createTask);
router.get('/:id', taskController.getTaskById);
router.put('/:id', updateTaskValidator, validate, taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

// ✅ Status update route
router.patch('/:id/status', taskStatusController.updateTaskStatus);

// Assignment
router.post('/:id/assign', assignTaskValidator, validate, taskController.assignTask);
router.delete('/:id/assign/:userId', taskController.removeAssignee);

// Activity log
router.get('/:id/activity', taskController.getTaskActivity);

export default router;
