const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is missing in server/.env');
  }

  const uri = process.env.MONGODB_URI.trim();
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error('Invalid MONGODB_URI format. Must start with mongodb:// or mongodb+srv://');
  }

  // Prevent Mongoose from buffering queries indefinitely when disconnected
  mongoose.set('bufferCommands', false);

  console.log('[Database] Connecting to MongoDB Atlas...');

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`[Database] MongoDB Atlas Connected Successfully (Host: ${conn.connection.host})`);
    return conn;
  } catch (err) {
    console.error(`[Database] MongoDB Atlas connection attempt failed: ${err.message}`);
    // Do not crash server, but log error clearly
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('[Database] MongoDB Atlas connection disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('[Database] MongoDB Atlas connection error:', err.message);
});

module.exports = connectDB;


