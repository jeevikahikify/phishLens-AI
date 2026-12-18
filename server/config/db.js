import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let memoryServer = null;
let activeMode = 'disconnected';

/**
 * Connects Mongoose to MongoDB Atlas using process.env.MONGO_URI.
 * In development/test only, if USE_IN_MEMORY_DB=true, starts an offline
 * mongodb-memory-server instance so APIs can be tested without Atlas access.
 */
export const connectDB = async () => {
  const useInMemory =
    process.env.USE_IN_MEMORY_DB === 'true' &&
    process.env.NODE_ENV !== 'production';

  let uri = process.env.MONGO_URI?.trim();

  if (useInMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const rootCacheDir = path.resolve(__dirname, '../../node_modules/.cache/mongodb-memory-server');
    const options = fs.existsSync(rootCacheDir)
      ? { binary: { downloadDir: rootCacheDir } }
      : {};

    memoryServer = await MongoMemoryServer.create(options);
    uri = memoryServer.getUri();
    activeMode = 'in-memory-dev';
    console.log('MongoDB mode: in-memory development database (offline)');
  } else {
    if (!uri) {
      throw new Error(
        'MONGO_URI is not set in server/.env. Add your MongoDB Atlas URI or set USE_IN_MEMORY_DB=true for offline development.'
      );
    }
    activeMode = 'atlas';
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  // Only log the host name, never the full URI or credentials.
  console.log(`MongoDB connected (${activeMode}) at host: ${conn.connection.host}`);
  return conn;
};

/**
 * Gracefully closes the Mongoose connection and stops any in-memory server.
 */
export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  activeMode = 'disconnected';
};

export const getDatabaseStatus = () => {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    state: stateMap[mongoose.connection.readyState] || 'unknown',
    mode: activeMode,
  };
};
