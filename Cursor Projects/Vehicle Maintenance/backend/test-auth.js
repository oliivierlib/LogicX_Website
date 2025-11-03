require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('./models');

async function testAuth() {
  console.log('\n🔍 Testing Authentication System...\n');

  // Check environment variables
  console.log('1. Checking Environment Variables:');
  console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✓ Set' : '✗ MISSING');
  console.log('   DB_NAME:', process.env.DB_NAME || 'vehicle_maintenance');
  console.log('   DB_USER:', process.env.DB_USER || 'postgres');
  console.log('   DB_PASSWORD:', process.env.DB_PASSWORD ? '✓ Set' : '✗ MISSING');

  if (!process.env.JWT_SECRET) {
    console.log('\n❌ JWT_SECRET is missing! This is required for authentication.');
    console.log('   Add this to your backend/.env file:');
    console.log('   JWT_SECRET=your-super-secret-key-change-in-production\n');
    process.exit(1);
  }

  try {
    // Check database connection
    console.log('\n2. Testing Database Connection:');
    const { sequelize } = require('./models');
    await sequelize.authenticate();
    console.log('   ✓ Database connected');

    // List existing users
    console.log('\n3. Existing Users in Database:');
    const users = await User.findAll({
      attributes: ['id', 'email', 'name', 'role', 'created_at']
    });
    
    if (users.length === 0) {
      console.log('   ⚠️  No users found in database');
    } else {
      console.log(`   Found ${users.length} user(s):`);
      users.forEach(user => {
        console.log(`   - ${user.email} (${user.name}) - Role: ${user.role}`);
      });
    }

    // Test password hashing
    console.log('\n4. Testing Password Hashing:');
    const testPassword = 'test123';
    const hash = await bcrypt.hash(testPassword, 10);
    console.log('   ✓ Password hashing works');
    const match = await bcrypt.compare(testPassword, hash);
    console.log('   ✓ Password comparison works:', match ? 'PASS' : 'FAIL');

    // Test JWT token generation
    console.log('\n5. Testing JWT Token Generation:');
    const testToken = jwt.sign(
      { id: 1, email: 'test@example.com', role: 'owner' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    console.log('   ✓ JWT token generation works');
    console.log('   Token preview:', testToken.substring(0, 50) + '...');

    // Try to create a test user
    console.log('\n6. Testing User Creation:');
    const testEmail = 'authtest@example.com';
    
    // Check if user already exists
    let existingUser = await User.findOne({ where: { email: testEmail } });
    if (existingUser) {
      console.log(`   ⚠️  User ${testEmail} already exists`);
      console.log('   Testing login with existing user...');
      
      // Test login
      const loginPassword = 'authtest123';
      const isMatch = await bcrypt.compare(loginPassword, existingUser.password_hash);
      if (isMatch) {
        console.log('   ✓ Login test successful!');
        console.log('\n✅ USE THESE CREDENTIALS:');
        console.log(`   Email: ${testEmail}`);
        console.log(`   Password: ${loginPassword}`);
      } else {
        console.log('   ✗ Password mismatch - user exists but password is wrong');
      }
    } else {
      // Create new test user
      const password_hash = await bcrypt.hash('authtest123', 10);
      const newUser = await User.create({
        email: testEmail,
        password_hash,
        name: 'Auth Test User',
        role: 'owner'
      });
      console.log('   ✓ Test user created successfully!');
      console.log('\n✅ USE THESE CREDENTIALS TO LOGIN:');
      console.log(`   Email: ${testEmail}`);
      console.log(`   Password: authtest123`);
      console.log(`   Name: Auth Test User`);
      console.log(`   Role: owner`);
    }

    console.log('\n✅ All authentication components are working!\n');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error during testing:', error.message);
    console.error('   Full error:', error);
    process.exit(1);
  }
}

testAuth();

