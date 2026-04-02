/**
 * Application-wide constants
 * Centralized enum-like values for consistency
 */

export const USER_ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
};

export const TASK_STATUS = {
  TODO: 'TODO',
  DOING: 'DOING',
  REVIEW: 'REVIEW',
  DONE: 'DONE',
  BLOCKED: 'BLOCKED',
};

export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
};

export const PROJECT_STATUS = {
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  COMPLETED: 'COMPLETED',
};

export const PROJECT_ROLE = {
  MEMBER: 'MEMBER',
  LEAD: 'LEAD',
};

export const NOTIFICATION_TYPES = {
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  TASK_UPDATED: 'TASK_UPDATED',
  TASK_COMMENTED: 'TASK_COMMENTED',
  TASK_DUE_SOON: 'TASK_DUE_SOON',
  TASK_OVERDUE: 'TASK_OVERDUE',
  PROJECT_INVITE: 'PROJECT_INVITE',
  MENTION: 'MENTION',
  REMINDER: 'REMINDER',
};

export const ACTIVITY_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  ASSIGN: 'ASSIGN',
  UNASSIGN: 'UNASSIGN',
  STATUS_CHANGE: 'STATUS_CHANGE',
  PRIORITY_CHANGE: 'PRIORITY_CHANGE',
  COMMENT: 'COMMENT',
  ATTACHMENT_ADD: 'ATTACHMENT_ADD',
  ATTACHMENT_REMOVE: 'ATTACHMENT_REMOVE',
};

export const ENTITY_TYPES = {
  TASK: 'TASK',
  PROJECT: 'PROJECT',
  COMMENT: 'COMMENT',
  USER: 'USER',
};

export const FILTER_OPTIONS = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  ALL: 'all',
  OVERDUE: 'overdue',
};

export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 10,
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];
