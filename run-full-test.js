const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const testUserRegistration = require('./test-full-registration');

async function runLocalValidation() {
  let mongoServer;
  try {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log('[Test Runner] Connected to test database environment.');

    await testUserRegistration();

    await mongoose.disconnect();
    await mongoServer.stop();
    process.exit(0);
  } catch (err) {
    console.error('[Test Runner Failed]:', err);
    if (mongoServer) await mongoServer.stop();
    process.exit(1);
  }
}

runLocalValidation();
