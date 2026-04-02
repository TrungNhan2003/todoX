import projectRepository from '../repositories/projectRepository.js';
import AppError from '../utils/AppError.js';
import { ACTIVITY_ACTIONS, ENTITY_TYPES } from '../utils/constants.js';
import activityLogService from './activityLogService.js';

/**
 * Create a new project
 */
export const createProject = async (projectData, userId) => {
  const { members, ...rest } = projectData;

  // Create project with owner
  const project = await projectRepository.create({
    ...rest,
    owner: userId,
    members: members?.map((m) => ({
      user: m.user,
      role: m.role || 'MEMBER',
    })),
  });

  // Log activity
  await activityLogService.log({
    user: userId,
    action: ACTIVITY_ACTIONS.CREATE,
    entity: { type: ENTITY_TYPES.PROJECT, id: project._id },
    metadata: { name: project.name },
  });

  return await projectRepository.getProjectById(project._id);
};

/**
 * Get projects for a user
 */
export const getUserProjects = async (userId, filters = {}) => {
  const query = {
    deletedAt: null,
    $or: [
      { owner: userId },
      { 'members.user': userId },
    ],
  };

  if (filters.status) {
    query.status = filters.status;
  }

  return await projectRepository.find(query, {
    populate: [
      { path: 'owner', select: 'fullName email avatar' },
      { path: 'members.user', select: 'fullName email avatar' },
    ],
  });
};

/**
 * Get project by ID
 */
export const getProjectById = async (projectId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  return project;
};

/**
 * Get project with stats
 */
export const getProjectWithStats = async (projectId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  const stats = await projectRepository.getProjectStats(projectId);

  return {
    project,
    stats,
  };
};

/**
 * Update project
 */
export const updateProject = async (projectId, updateData, userId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  // Check ownership
  if (project.owner._id.toString() !== userId) {
    throw AppError.forbidden('Bạn không có quyền sửa project này');
  }

  const updatedProject = await projectRepository.update(projectId, updateData);

  // Log activity
  await activityLogService.log({
    user: userId,
    action: ACTIVITY_ACTIONS.UPDATE,
    entity: { type: ENTITY_TYPES.PROJECT, id: projectId },
    metadata: updateData,
  });

  return updatedProject;
};

/**
 * Delete project (soft delete)
 */
export const deleteProject = async (projectId, userId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  // Check ownership
  if (project.owner._id.toString() !== userId) {
    throw AppError.forbidden('Bạn không có quyền xóa project này');
  }

  await projectRepository.softDelete(projectId);

  // Log activity
  await activityLogService.log({
    user: userId,
    action: ACTIVITY_ACTIONS.DELETE,
    entity: { type: ENTITY_TYPES.PROJECT, id: projectId },
    metadata: { name: project.name },
  });

  return { message: 'Xóa project thành công' };
};

/**
 * Add member to project
 */
export const addMember = async (projectId, userId, role, currentUserId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  // Check ownership
  if (project.owner._id.toString() !== currentUserId) {
    throw AppError.forbidden('Bạn không có quyền thêm member vào project này');
  }

  await projectRepository.addMember(projectId, userId, role);

  // Log activity
  await activityLogService.log({
    user: currentUserId,
    action: ACTIVITY_ACTIONS.ASSIGN,
    entity: { type: ENTITY_TYPES.PROJECT, id: projectId },
    metadata: { addedUser: userId, role },
  });

  return await projectRepository.getProjectById(projectId);
};

/**
 * Remove member from project
 */
export const removeMember = async (projectId, userIdToRemove, currentUserId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  // Check ownership
  if (project.owner._id.toString() !== currentUserId) {
    throw AppError.forbidden('Bạn không có quyền xóa member khỏi project này');
  }

  await projectRepository.removeMember(projectId, userIdToRemove);

  // Log activity
  await activityLogService.log({
    user: currentUserId,
    action: ACTIVITY_ACTIONS.UNASSIGN,
    entity: { type: ENTITY_TYPES.PROJECT, id: projectId },
    metadata: { removedUser: userIdToRemove },
  });

  return await projectRepository.getProjectById(projectId);
};

/**
 * Archive project
 */
export const archiveProject = async (projectId, userId) => {
  const project = await projectRepository.getProjectById(projectId);

  if (!project) {
    throw AppError.notFound('Project không tồn tại');
  }

  // Check ownership
  if (project.owner._id.toString() !== userId) {
    throw AppError.forbidden('Bạn không có quyền archive project này');
  }

  await projectRepository.archiveProject(projectId);

  // Log activity
  await activityLogService.log({
    user: userId,
    action: ACTIVITY_ACTIONS.UPDATE,
    entity: { type: ENTITY_TYPES.PROJECT, id: projectId },
    metadata: { status: 'ARCHIVED' },
  });

  return { message: 'Archive project thành công' };
};
