import { body, param, query } from 'express-validator';

export const createCommentValidator = [
  param('taskId')
    .isMongoId()
    .withMessage('Task ID không hợp lệ'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Nội dung không được để trống')
    .isLength({ max: 2000 })
    .withMessage('Nội dung không được vượt quá 2000 ký tự'),
  body('parentCommentId')
    .optional()
    .isMongoId()
    .withMessage('Parent comment ID không hợp lệ'),
];

export const updateCommentValidator = [
  param('id')
    .isMongoId()
    .withMessage('Comment ID không hợp lệ'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Nội dung không được để trống')
    .isLength({ max: 2000 })
    .withMessage('Nội dung không được vượt quá 2000 ký tự'),
];

export const getCommentsValidator = [
  param('taskId')
    .isMongoId()
    .withMessage('Task ID không hợp lệ'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page phải là số nguyên dương'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit phải từ 1 đến 50'),
];
