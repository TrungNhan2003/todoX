import express from 'express';
import * as taskAssignmentController from '../controllers/taskAssignmentController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Assign user to task
router.post('/:taskId/assign', taskAssignmentController.assignUser);

// Remove user from task
router.delete('/:taskId/assign/:userId', taskAssignmentController.removeUser);

// Get task assignments
router.get('/:taskId/assignments', taskAssignmentController.getAssignments);

// Get my assignments
router.get('/my-assignments', taskAssignmentController.getMyAssignments);

// Update assignment status (accept/decline)
router.patch('/assignments/:id/status', taskAssignmentController.updateAssignmentStatus);

export default router;
