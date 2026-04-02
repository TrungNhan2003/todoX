import express from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { registerValidator, loginValidator, changePasswordValidator } from '../validators/authValidator.js';
import validate from '../middlewares/validation.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public routes
router.post('/register', authLimiter, registerValidator, validate, authController.register);
router.post('/login', authLimiter, loginValidator, validate, authController.login);

// Protected routes
router.get('/me', authenticate, authController.getCurrentUser);
router.put('/change-password', authenticate, changePasswordValidator, validate, authController.changePassword);

export default router;
