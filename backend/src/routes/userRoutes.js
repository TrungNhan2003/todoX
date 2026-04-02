import express from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorization.js';
import { USER_ROLES } from '../utils/constants.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/search', userController.searchUsers);
router.get('/:id', userController.getUserProfile);
router.delete('/:id', authorize(USER_ROLES.ADMIN), userController.deleteUser);

export default router;
