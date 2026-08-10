require('dotenv').config();
const mongoose = require('mongoose');

async function testConnectionDirect() {
  console.log('Testing Atlas connection with current server/.env...');
  const uri = process.env.MONGODB_URI;

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('[SUCCESS] Connected to MongoDB Atlas!');
    console.log('[Mongoose ReadyState]:', mongoose.connection.readyState);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('[ERROR CODE]:', err.code);
    console.error('[ERROR MESSAGE]:', err.message);
    process.exit(1);
  }
}

testConnectionDirect();
