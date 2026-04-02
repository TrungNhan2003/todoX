import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    console.log('✅ Liên kết CSDL thành công!');
  } catch (error) {
    logger.error('Database connection error:', error);
    console.error('❌ Lỗi khi kết nối CSDL:', error.message);
    process.exit(1);
  }
};

export default connectDB;
