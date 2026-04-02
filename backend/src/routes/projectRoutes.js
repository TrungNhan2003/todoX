import express from 'express';
import * as projectController from '../controllers/projectController.js';
import { authenticate } from '../middlewares/auth.js';
import {
  createProjectValidator,
  updateProjectValidator,
  addMemberValidator,
} from '../validators/projectValidator.js';
import validate from '../middlewares/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', projectController.getProjects);
router.post('/', createProjectValidator, validate, projectController.createProject);
router.get('/:id', projectController.getProjectById);
router.put('/:id', updateProjectValidator, validate, projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

// Member management
router.post('/:id/members', addMemberValidator, validate, projectController.addMember);
router.delete('/:id/members/:userId', projectController.removeMember);

// Archive
router.post('/:id/archive', projectController.archiveProject);

export default router;
