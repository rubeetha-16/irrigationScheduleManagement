require('dotenv').config();
const mongoose = require('mongoose');

async function testAtlasAuthDetailed() {
  console.log('===================================================');
  console.log('🔍 MongoDB Atlas Connection & Auth Diagnostic');
  console.log('===================================================');

  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is missing in server/.env');
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI.trim();

  // Basic URL structure analysis without printing secrets
  const scheme = uri.split('://')[0];
  const rest = uri.split('://')[1] || '';
  const userPassPart = rest.split('@')[0] || '';
  const hostPart = rest.split('@')[1] ? rest.split('@')[1].split('/')[0] : '';
  
  const hasUser = userPassPart.includes(':');
  const rawUsername = hasUser ? userPassPart.split(':')[0] : '';
  const rawPassword = hasUser ? userPassPart.split(':')[1] : '';

  console.log(`- Connection Scheme: ${scheme}://`);
  console.log(`- Host Domain: ${hostPart}`);
  console.log(`- Username Provided: ${rawUsername ? 'YES' : 'NO'}`);
  console.log(`- Password Provided: ${rawPassword ? 'YES' : 'NO'}`);
  console.log(`- Password Has Special Chars needing URL-encoding: ${/[@#\/:\?&=+]/.test(rawPassword)}`);

  console.log('\nAttempting Mongoose connection to Atlas (5s timeout)...');
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`\n✅ MONGOOSE CONNECTION SUCCESS!`);
    console.log(`- Mongoose readyState: ${mongoose.connection.readyState} (1 = Connected)`);
    console.log(`- Connected Host: ${conn.connection.host}`);
    console.log(`- Database Name: ${conn.connection.name}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.log(`\n❌ MONGOOSE CONNECTION FAILED`);
    console.log(`- Mongoose readyState: ${mongoose.connection.readyState} (0 = Disconnected)`);
    console.log(`- Error Code: ${err.code || err.codeName || 'NO_CODE'}`);
    console.log(`- Error Name: ${err.name}`);
    console.log(`- Error Message: ${err.message}`);

    console.log('\n--- DIAGNOSTIC CATEGORIZATION ---');
    if (err.message.includes('bad auth') || err.code === 8000 || err.message.includes('Authentication failed')) {
      console.log('🔴 CAUSE: Invalid Database Username / Password or Malformed Credentials.');
      console.log('   Action Required: Verify the database user created in MongoDB Atlas -> Security -> Database Access.');
      if (/[@#\/:\?&=+]/.test(rawPassword)) {
        console.log('   Note: Password contains special characters. Ensure special characters like "@", "#", "/", ":" are URL-encoded (e.g., "@" -> "%40", "#" -> "%23").');
      }
    } else if (err.message.includes('Server selection timed out') || err.name === 'MongooseServerSelectionError') {
      console.log('🔴 CAUSE: IP Network Access Restriction / Firewall Timeout.');
      console.log('   Action Required: Go to MongoDB Atlas Dashboard -> Network Access -> Add IP Address -> Add Current IP or 0.0.0.0/0 (Allow Access From Anywhere).');
    } else if (err.message.includes('insufficient permissions') || err.message.includes('not authorized')) {
      console.log('🔴 CAUSE: Insufficient Database User Permissions.');
      console.log('   Action Required: Ensure database user role is set to "Read and write to any database" or "Atlas admin".');
    } else {
      console.log('🔴 CAUSE: Connection Error:', err.message);
    }

    process.exit(1);
  }
}

testAtlasAuthDetailed();
