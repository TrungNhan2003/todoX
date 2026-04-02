/**
 * Seed script to initialize default statuses and priorities
 * Run once on first setup: node src/scripts/seed.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const TaskStatus = (await import('../models/TaskStatus.js')).default;
const Priority = (await import('../models/Priority.js')).default;

const defaultStatuses = [
  { name: 'TODO', description: 'Chưa bắt đầu', color: '#6B7280', order: 1, isDefault: true },
  { name: 'DOING', description: 'Đang làm', color: '#3B82F6', order: 2 },
  { name: 'REVIEW', description: 'Đang review', color: '#F59E0B', order: 3 },
  { name: 'DONE', description: 'Hoàn thành', color: '#10B981', order: 4 },
  { name: 'BLOCKED', description: 'Bị chặn', color: '#EF4444', order: 5 },
];

const defaultPriorities = [
  { name: 'LOW', description: 'Thấp', color: '#10B981', level: 1 },
  { name: 'MEDIUM', description: 'Trung bình', color: '#3B82F6', level: 2 },
  { name: 'HIGH', description: 'Cao', color: '#F59E0B', level: 3 },
  { name: 'URGENT', description: 'Khẩn cấp', color: '#EF4444', level: 4 },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    console.log('✅ Connected to MongoDB');

    // Seed statuses
    for (const statusData of defaultStatuses) {
      const existing = await TaskStatus.findOne({ name: statusData.name });
      if (!existing) {
        await TaskStatus.create(statusData);
        console.log(`✅ Created status: ${statusData.name}`);
      }
    }

    // Seed priorities
    for (const priorityData of defaultPriorities) {
      const existing = await Priority.findOne({ name: priorityData.name });
      if (!existing) {
        await Priority.create(priorityData);
        console.log(`✅ Created priority: ${priorityData.name}`);
      }
    }

    console.log('\n🎉 Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
