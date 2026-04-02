import express from 'express';
import * as priorityController from '../controllers/priorityController.js';

const router = express.Router();

// Public route - get all priorities
router.get('/', priorityController.getAllPriorities);

// Initialize default priorities (admin only - optional)
router.post('/init', priorityController.initializePriorities);

export default router;
