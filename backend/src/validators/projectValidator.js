import { body, param, query } from 'express-validator';
import { PROJECT_STATUS } from '../utils/constants.js';

export const createProjectValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Tên project không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tên project không được vượt quá 200 ký tự'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Mô tả không được vượt quá 2000 ký tự'),
  body('status')
    .optional()
    .isIn(Object.values(PROJECT_STATUS))
    .withMessage(`Status phải là một trong các giá trị: ${Object.values(PROJECT_STATUS).join(', ')}`),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date không hợp lệ'),
  body('members')
    .optional()
    .isArray()
    .withMessage('Members phải là mảng'),
];

export const updateProjectValidator = [
  param('id')
    .isMongoId()
    .withMessage('Project ID không hợp lệ'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tên project không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tên project không được vượt quá 200 ký tự'),
  body('status')
    .optional()
    .isIn(Object.values(PROJECT_STATUS))
    .withMessage(`Status phải là một trong các giá trị: ${Object.values(PROJECT_STATUS).join(', ')}`),
];

export const addMemberValidator = [
  param('id')
    .isMongoId()
    .withMessage('Project ID không hợp lệ'),
  body('userId')
    .isMongoId()
    .withMessage('User ID không hợp lệ'),
  body('role')
    .optional()
    .isIn(['MEMBER', 'LEAD'])
    .withMessage('Role phải là MEMBER hoặc LEAD'),
];
