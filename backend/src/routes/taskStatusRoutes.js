import express from 'express';
import * as taskStatusController from '../controllers/taskStatusController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Public route - get all statuses
router.get('/', taskStatusController.getAllStatuses);

// Initialize default statuses (admin only - optional)
router.post('/init', taskStatusController.initializeStatuses);

export default router;
