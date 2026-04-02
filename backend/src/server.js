import dotenv from 'dotenv';
dotenv.config();

import app from './config/app.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { startAllJobs } from './jobs/reminderScheduler.js';

const PORT = process.env.PORT || 5001;

// Connect to database and start server
connectDB().then(() => {
  // Start background jobs
  startAllJobs();

  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    console.log(`✅ Server bắt đầu trên cổng ${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api`);
    console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  console.error('❌ Unhandled Rejection:', err);
  // Don't exit - let the error handler deal with it
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});
