/**
 * Seed script to create a default project
 * Run: node src/scripts/seed-project.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const Project = (await import('../models/Project.js')).default;
const User = (await import('../models/User.js')).default;

async function seedProject() {
  try {
    await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
    console.log('✅ Connected to MongoDB');

    // Get first user or create one
    let user = await User.findOne().exec();
    
    if (!user) {
      user = await User.create({
        email: 'demo@example.com',
        password: 'Demo1234',
        fullName: 'Demo User',
      });
      console.log('✅ Created demo user: demo@example.com / Demo1234');
    }

    // Create default project
    const existingProject = await Project.findOne({ name: 'Default Project' });
    
    if (!existingProject) {
      await Project.create({
        name: 'Default Project',
        description: 'Project mặc định để test',
        owner: user._id,
        status: 'ACTIVE',
      });
      console.log('✅ Created default project');
    } else {
      console.log('ℹ️ Default project already exists');
    }

    console.log('\n🎉 Seed completed!');
    console.log('\n📝 Test credentials:');
    console.log('   Email: demo@example.com');
    console.log('   Password: Demo1234');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
}

seedProject();
