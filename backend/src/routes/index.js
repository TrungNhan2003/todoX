import express from 'express';
import authRoutes from './authRoutes.js';
import taskRoutes from './taskRoutes.js';
import projectRoutes from './projectRoutes.js';
import commentRoutes from './commentRoutes.js';
import userRoutes from './userRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import taskStatusRoutes from './taskStatusRoutes.js';
import priorityRoutes from './priorityRoutes.js';
import taskAssignmentRoutes from './taskAssignmentRoutes.js';

const router = express.Router();

// API routes
router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/projects', projectRoutes);
router.use('/comments', commentRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/task-statuses', taskStatusRoutes);
router.use('/priorities', priorityRoutes);
router.use('/task-assignments', taskAssignmentRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
