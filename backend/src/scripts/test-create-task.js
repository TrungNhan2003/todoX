/**
 * Test script to debug task creation
 * Run: node src/scripts/test-create-task.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    console.log('✅ Connected to MongoDB');

    // Get test user
    const User = (await import('../models/User.js')).default;
    const user = await User.findOne({ email: 'demo@example.com' });
    
    if (!user) {
      console.log('❌ User not found. Please register first.');
      process.exit(1);
    }
    
    console.log('👤 User:', user.email, user._id);

    // Get project
    const Project = (await import('../models/Project.js')).default;
    const project = await Project.findOne();
    
    if (!project) {
      console.log('❌ No project found. Please create one first.');
      process.exit(1);
    }
    
    console.log('📁 Project:', project.name, project._id);

    // Get status and priority
    const TaskStatus = (await import('../models/TaskStatus.js')).default;
    const Priority = (await import('../models/Priority.js')).default;
    const todoStatus = await TaskStatus.findOne({ name: 'TODO' });
    const mediumPriority = await Priority.findOne({ name: 'MEDIUM' });

    // Create task
    const Task = (await import('../models/Task.js')).default;
    const task = await Task.create({
      title: 'Test Task',
      description: 'Created by test script',
      project: project._id,
      createdBy: user._id,
      status: todoStatus._id,
      priority: mediumPriority._id,
    });

    console.log('✅ Task created:', task._id);
    console.log('   Title:', task.title);
    console.log('   Created By:', task.createdBy);
    console.log('   Status:', task.status);
    console.log('   Priority:', task.priority);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

test();
