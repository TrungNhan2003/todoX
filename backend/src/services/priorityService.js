import priorityRepository from '../repositories/priorityRepository.js';
import AppError from '../utils/AppError.js';

/**
 * Get all priorities
 */
export const getAllPriorities = async () => {
  return await priorityRepository.getAllPriorities();
};

/**
 * Initialize default priorities (call once on setup)
 */
export const initializeDefaultPriorities = async () => {
  const defaultPriorities = [
    { name: 'LOW', description: 'Thấp', color: '#10B981', level: 1 },
    { name: 'MEDIUM', description: 'Trung bình', color: '#3B82F6', level: 2 },
    { name: 'HIGH', description: 'Cao', color: '#F59E0B', level: 3 },
    { name: 'URGENT', description: 'Khẩn cấp', color: '#EF4444', level: 4 },
  ];

  for (const priorityData of defaultPriorities) {
    const existing = await priorityRepository.model.findOne({ name: priorityData.name });
    if (!existing) {
      await priorityRepository.create(priorityData);
    }
  }
};
