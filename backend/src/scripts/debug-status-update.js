/**
 * Debug script for task status update
 * Run: node src/scripts/debug-status-update.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function debug() {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    console.log('✅ Connected to MongoDB');

    const Task = (await import('../models/Task.js')).default;
    const TaskStatus = (await import('../models/TaskStatus.js')).default;

    const taskId = '69ce38ef7ae3a99957f9ecd2';
    const doneStatusId = '69cdea82f9f17a17e7144097';

    // Get current task
    const task = await Task.findById(taskId);
    console.log('\n📋 BEFORE UPDATE:');
    console.log('  Status ID:', task.status);
    
    const currentStatus = await TaskStatus.findById(task.status);
    console.log('  Status Name:', currentStatus.name);

    // Update using findByIdAndUpdate
    console.log('\n🔄 Updating...');
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { 
        status: doneStatusId,
        completedAt: new Date()
      },
      { 
        new: true,
        runValidators: true
      }
    );

    console.log('\n✅ AFTER UPDATE:');
    console.log('  Status ID:', updatedTask.status);
    console.log('  CompletedAt:', updatedTask.completedAt);
    
    const newStatus = await TaskStatus.findById(updatedTask.status);
    console.log('  Status Name:', newStatus.name);

    // Verify by finding again
    console.log('\n🔍 VERIFYING...');
    const verifiedTask = await Task.findById(taskId);
    const verifiedStatus = await TaskStatus.findById(verifiedTask.status);
    console.log('  Verified Status:', verifiedStatus.name);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

debug();
