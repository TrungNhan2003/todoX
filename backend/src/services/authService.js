import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';
import userRepository from '../repositories/userRepository.js';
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
    throw AppError.conflict('Email đã được đăng ký');
  }

  // Create unique database name for user
  const dbName = `todox_${email.replace(/[^a-zA-Z0-9]/g, '_')}`;

  // Create user with database name
  const user = await userRepository.create({
    email,
    password,
    fullName,
    databaseName: dbName,
    role: USER_ROLES.USER,
  });

  // Generate token
  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      databaseName: user.databaseName,
    },
    token,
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
