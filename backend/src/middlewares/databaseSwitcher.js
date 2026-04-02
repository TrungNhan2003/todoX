import mongoose from 'mongoose';

// Cache database connections
const dbConnections = new Map();

/**
 * Get user's database connection
 * Creates new connection if doesn't exist
 */
export const getUserDb = async (user) => {
  if (!user || !user.databaseName) {
    // Return default connection if no database name
    return mongoose.connection;
  }

  // Check if connection exists in cache
  if (dbConnections.has(user.databaseName)) {
    return dbConnections.get(user.databaseName);
  }

  // Create new connection for user's database
  const baseUri = process.env.MONGODB_CONNECTIONSTRING.split('/').slice(0, -1).join('/');
  const userUri = `${baseUri}/${user.databaseName}?authSource=admin`;

  try {
    const conn = await mongoose.createConnection(userUri, {
      serverSelectionTimeoutMS: 5000,
    });

    // Cache the connection
    dbConnections.set(user.databaseName, conn);

    console.log(`✅ Connected to user database: ${user.databaseName}`);
    return conn;
  } catch (error) {
    // If database doesn't exist, use default database
    console.log(`ℹ️ User database ${user.databaseName} doesn't exist, using default`);
    return mongoose.connection;
  }
};

/**
 * Middleware to set user's database
 */
export const switchUserDatabase = async (req, res, next) => {
  if (!req.user || !req.user.databaseName) {
    return next();
  }

  try {
    const userDb = await getUserDb(req.user);
    req.userDb = userDb;
    next();
  } catch (error) {
    console.error('Error switching database:', error);
    next();
  }
};

export default switchUserDatabase;
