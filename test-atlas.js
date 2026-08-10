require('dotenv').config();
const mongoose = require('mongoose');

async function testAtlas() {
  console.log('[Atlas Test] Testing MongoDB connection...');
  console.log(`[Atlas Test] MONGODB_URI defined: ${!!process.env.MONGODB_URI}`);

  try {
    // Test connection with Mongoose
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Atlas Test] SUCCESS! Connected to host: ${conn.connection.host}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('[Atlas Test] FAILED with error code:', err.code || 'NO_CODE');
    console.error('[Atlas Test] Error message:', err.message);
    process.exit(1);
  }
}

testAtlas();
