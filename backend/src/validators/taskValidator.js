import { body, param, query } from 'express-validator';

export const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Tiêu đề không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tiêu đề không được vượt quá 200 ký tự'),
  body('description')
    .optional()
    .isLength({ max: 5000 })
    .withMessage('Mô tả không được vượt quá 5000 ký tự'),
  body('project')
    .notEmpty()
    .withMessage('Project ID không được để trống')
    .isMongoId()
    .withMessage('Project ID không hợp lệ'),
  body('status')
    .optional()
    .isMongoId()
    .withMessage('Status ID không hợp lệ'),
  body('priority')
    .optional()
    .isMongoId()
    .withMessage('Priority ID không hợp lệ'),
  body('isPriority')
    .optional()
    .isBoolean()
    .withMessage('isPriority phải là boolean'),
  body('assignees')
    .optional()
    .isArray()
    .withMessage('Assignees phải là mảng'),
  body('assignees.*.user')
    .optional()
    .isMongoId()
    .withMessage('User ID không hợp lệ'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date không hợp lệ'),
  body('estimatedHours')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Estimated hours phải là số dương'),
];

export const updateTaskValidator = [
  param('id')
    .isMongoId()
    .withMessage('Task ID không hợp lệ'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tiêu đề không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tiêu đề không được vượt quá 200 ký tự'),
  body('status')
    .optional()
    .isMongoId()
    .withMessage('Status ID không hợp lệ'),
  body('priority')
    .optional()
    .isMongoId()
    .withMessage('Priority ID không hợp lệ'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date không hợp lệ'),
];

export const getTasksValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page phải là số nguyên dương'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit phải từ 1 đến 100'),
  query('status')
    .optional()
    .isMongoId()
    .withMessage('Status ID không hợp lệ'),
];

export const assignTaskValidator = [
  param('id')
    .isMongoId()
    .withMessage('Task ID không hợp lệ'),
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('UserIds phải là mảng không rỗng'),
  body('userIds.*')
    .isMongoId()
    .withMessage('User ID không hợp lệ'),
];
