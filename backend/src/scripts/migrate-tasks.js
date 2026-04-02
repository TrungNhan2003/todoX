/**
 * Migration script to update old tasks to use new status schema
 * Run: node src/scripts/migrate-tasks.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function migrateTasks() {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    console.log('✅ Connected to MongoDB');

    const Task = (await import('../models/Task.js')).default;
    const TaskStatus = (await import('../models/TaskStatus.js')).default;

    // Get TODO and DONE statuses
    const todoStatus = await TaskStatus.findOne({ name: 'TODO' });
    const doneStatus = await TaskStatus.findOne({ name: 'DONE' });

    if (!todoStatus || !doneStatus) {
      console.log('❌ Please run seed script first: npm run seed');
      process.exit(1);
    }

    // Use native MongoDB collection to bypass schema validation
    const collection = Task.collection;

    // Update active tasks to TODO
    const activeResult = await collection.updateMany(
      { status: 'active' },
      { $set: { status: todoStatus._id } }
    );
    console.log(`✅ Updated ${activeResult.modifiedCount} active tasks to TODO`);

    // Update complete tasks to DONE
    const completeResult = await collection.updateMany(
      { status: 'complete' },
      { $set: { status: doneStatus._id, completedAt: new Date() } }
    );
    console.log(`✅ Updated ${completeResult.modifiedCount} complete tasks to DONE`);

    console.log('\n🎉 Migration completed successfully!');
    console.log('\n📝 Old tasks now use the new status system:');
    console.log('   - "active" → "TODO"');
    console.log('   - "complete" → "DONE"');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrateTasks();
