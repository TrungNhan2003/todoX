import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import AppError from '../utils/AppError.js';
import userRepository from '../repositories/userRepository.js';
import emailService from './emailService.js';
import { USER_ROLES } from '../utils/constants.js';

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Register a new user
 */
export const register = async (email, password, fullName) => {
  // Check if user already exists
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    if (!existingUser.isVerified) {
      throw AppError.conflict('Email đã được đăng ký nhưng chưa xác thực. Vui lòng kiểm tra email của bạn.');
    }
    throw AppError.conflict('Email đã được đăng ký');
  }

  // Create unique database name for user
  const dbName = `todox_${email.replace(/[^a-zA-Z0-9]/g, '_')}`;

  // Generate verification token
  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  // Create user with database name
  const user = await userRepository.create({
    email,
    password,
    fullName,
    databaseName: dbName,
    role: USER_ROLES.USER,
    isVerified: false,
    verificationToken,
    verificationTokenExpiresAt,
  });

  // Send verification email
  await emailService.sendVerificationEmail(email, fullName, verificationToken);

  return {
    message: 'Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.',
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      databaseName: user.databaseName,
      isVerified: user.isVerified,
    },
  };
};

/**
 * Login user
 */
export const login = async (email, password) => {
  // Find user with password
  const user = await userRepository.findByEmailWithPassword(email);

  if (!user) {
    throw AppError.unauthorized('Email hoặc mật khẩu không đúng');
  }

  // Verify password
  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw AppError.unauthorized('Email hoặc mật khẩu không đúng');
  }

  // Check if user is active
  if (!user.isActive) {
    throw AppError.forbidden('Tài khoản đã bị vô hiệu hóa');
  }

  // Check if user is verified
  if (!user.isVerified) {
    throw AppError.unauthorized('Tài khoản chưa được xác thực. Vui lòng kiểm tra email của bạn.');
  }

  // Update last login
  await userRepository.updateLastLogin(user._id);

  // Generate token
  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      isVerified: user.isVerified,
    },
    token,
  };
};

/**
 * Verify JWT token
 */
export const verifyToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userRepository.findById(decoded.id);

    if (!user) {
      throw AppError.unauthorized('User không tồn tại');
    }

    return user;
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw AppError.unauthorized('Token không hợp lệ hoặc đã hết hạn');
    }
    throw error;
  }
};

/**
 * Change password
 */
export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await userRepository.findByEmailWithPassword(userId);

  if (!user) {
    throw AppError.notFound('User không tồn tại');
  }

  // Verify current password
  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    throw AppError.unauthorized('Mật khẩu hiện tại không đúng');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  return { message: 'Đổi mật khẩu thành công' };
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (userId) => {
  const user = await userRepository.getUserProfile(userId);

  if (!user) {
    throw AppError.notFound('User không tồn tại');
  }

  return user;
};

/**
 * Verify email with token
 */
export const verifyEmail = async (token) => {
  if (!token) {
    throw AppError.badRequest('Token xác thực không được cung cấp');
  }

  // Find user with this verification token
  const user = await userRepository.findByQuery({
    verificationToken: token,
    verificationTokenExpiresAt: { $gt: new Date() },
    deletedAt: null, // Ensure we don't find deleted users
  });

  if (!user) {
    // Check if user exists but token is expired
    const expiredUser = await userRepository.findByQuery({
      verificationToken: token,
      deletedAt: null,
    });

    if (expiredUser) {
      throw AppError.badRequest('Token xác thực đã hết hạn. Vui lòng yêu cầu gửi lại email xác thực.');
    }

    throw AppError.badRequest('Token xác thực không hợp lệ hoặc đã hết hạn');
  }

  // Mark user as verified
  user.isVerified = true;
  user.verificationToken = null;
  user.verificationTokenExpiresAt = null;
  await user.save();

  // Send welcome email
  await emailService.sendWelcomeEmail(user.email, user.fullName);

  return {
    message: 'Xác thực tài khoản thành công',
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      isVerified: user.isVerified,
    },
  };
};

/**
 * Resend verification email
 */
export const resendVerificationEmail = async (email) => {
  const user = await userRepository.findByEmail(email);

  if (!user) {
    throw AppError.notFound('Email không tồn tại trong hệ thống');
  }

  if (user.isVerified) {
    throw AppError.badRequest('Tài khoản đã được xác thực');
  }

  // Generate new verification token
  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  user.verificationToken = verificationToken;
  user.verificationTokenExpiresAt = verificationTokenExpiresAt;
  await user.save();

  // Send verification email
  await emailService.sendVerificationEmail(user.email, user.fullName, verificationToken);

  return { message: 'Email xác thực đã được gửi lại. Vui lòng kiểm tra email của bạn.' };
};
