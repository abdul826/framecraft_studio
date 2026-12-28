import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDatabase() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is not configured in server/.env.');
  }

  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('[DB] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('[DB] Disconnected from MongoDB.');
  });

  await mongoose.connect(env.mongoUri, {
    dbName: env.dbName,
    autoIndex: !env.isProd,
    serverSelectionTimeoutMS: 10000,
  });

  isConnected = true;
  console.log(`[DB] Connected to MongoDB database "${env.dbName}".`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    console.log('[DB] Gracefully disconnected from MongoDB.');
  }
}

export function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
