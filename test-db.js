require('dotenv').config();
const connectDB = require('./src/config/db');

async function testConnection() {
  try {
    console.log('[Test] Validating environment configuration...');
    if (!process.env.MONGODB_URI) {
      console.error('[Test] FAIL: MONGODB_URI is not defined in server/.env');
      process.exit(1);
    }

    const uri = process.env.MONGODB_URI.trim();
    if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
      console.error('[Test] FAIL: MONGODB_URI does not start with mongodb:// or mongodb+srv://');
      process.exit(1);
    }
    console.log('[Test] OK: MONGODB_URI exists and format is valid (mongodb+srv:// scheme detected).');

    console.log('[Test] Connecting to MongoDB Atlas...');
    const conn = await connectDB();
    console.log('[Test] SUCCESS: Connected to MongoDB Atlas cluster!');
    await conn.connection.close();
    console.log('[Test] Connection closed cleanly.');
    process.exit(0);
  } catch (err) {
    console.error('[Test] ERROR: MongoDB Atlas Connection Failed:');
    console.error(err.message);
    process.exit(1);
  }
}

testConnection();
