import express from 'express';
import * as authController from '../controllers/authController.js';
import * as verificationController from '../controllers/verificationController.js';
import { authenticate } from '../middlewares/auth.js';
import { registerValidator, loginValidator, changePasswordValidator } from '../validators/authValidator.js';
import validate from '../middlewares/validation.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public routes
router.post('/register', authLimiter, registerValidator, validate, authController.register);
router.post('/login', authLimiter, loginValidator, validate, authController.login);

// Email verification routes
router.get('/verify-email', verificationController.verifyEmail);
router.post('/resend-verification', authLimiter, verificationController.resendVerification);
router.post('/reset-verification', verificationController.resetVerification);

// Protected routes
router.get('/me', authenticate, authController.getCurrentUser);
router.put('/change-password', authenticate, changePasswordValidator, validate, authController.changePassword);

export default router;
