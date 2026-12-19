import mongoose from 'mongoose';
import { env } from './env.js';

let cachedPromise = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);
  if (!cachedPromise) {
    cachedPromise = mongoose.connect(env.mongoUri, {
      bufferCommands: false,
      maxPoolSize: 5,
    });
  }

  try {
    const conn = await cachedPromise;
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    cachedPromise = null;
    throw err;
  }
}

export async function disconnectDB() {
  cachedPromise = null;
  await mongoose.connection.close();
}
