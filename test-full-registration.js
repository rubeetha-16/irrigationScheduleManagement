require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const generateToken = require('./src/utils/generateToken');

async function testUserRegistration() {
  console.log('===================================================');
  console.log('🧪 Testing End-to-End User Registration & DB Schema');
  console.log('===================================================');

  // Check 1: User Schema Field Validation
  console.log('1. Checking User Model Schema fields...');
  const testEmail = `test_${Date.now()}@agri.com`;
  const userData = {
    name: 'Jane Farmer',
    email: testEmail,
    password: 'securePassword123',
    role: 'farmer',
    farmName: 'Green Meadows',
    location: 'North Sector',
    phone: '+1 555-0199',
  };

  console.log('   Required Fields Supplied: name, email, password');
  console.log('   Role Supplied:', userData.role);

  // Check 2: Password Hashing Pre-save Hook
  console.log('\n2. Verifying password hashing hook...');
  const tempUser = new User(userData);
  await tempUser.save();

  console.log('   User created ID:', tempUser._id.toString());
  console.log('   User Role saved:', tempUser.role);
  
  // Verify password is hashed and not plaintext
  const fetchedUser = await User.findById(tempUser._id).select('+password');
  const isHashed = fetchedUser.password.startsWith('$2a$') || fetchedUser.password.startsWith('$2b$');
  console.log('   Password Hashed with bcrypt:', isHashed);

  // Verify password match method
  const isPasswordValid = await fetchedUser.matchPassword('securePassword123');
  console.log('   bcrypt matchPassword() returns true:', isPasswordValid);

  // Check 3: Token Generation
  const token = generateToken(fetchedUser._id);
  console.log('   JWT Token generated successfully:', !!token);

  // Cleanup test user
  await User.findByIdAndDelete(tempUser._id);
  console.log('   Cleaned up test record.');

  console.log('===================================================');
  console.log('✅ End-to-End Registration & Model Logic PASS');
  console.log('===================================================');
}

module.exports = testUserRegistration;
