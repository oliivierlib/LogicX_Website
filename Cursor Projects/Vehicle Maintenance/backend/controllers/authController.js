const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Register new user
exports.register = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      email,
      password_hash,
      name,
      role: role || 'owner'
    });

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login with email and password
exports.login = async (req, res) => {
  console.log('🔐 LOGIN REQUEST RECEIVED');
  console.log('   Body:', req.body);
  console.log('   Email:', req.body.email);
  
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('   ❌ Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    console.log('   🔍 Looking for user:', email);
    
    // Find user
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      console.log('   ❌ User not found');
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    console.log('   ✓ User found:', user.email);
    
    if (!user.password_hash) {
      console.log('   ❌ User has no password hash');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('   🔑 Checking password...');
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      console.log('   ❌ Password mismatch');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('   ✓ Password correct!');
    console.log('   🎟️  Generating token...');
    
    // Generate token
    const token = generateToken(user);

    console.log('   ✅ Login successful for:', user.email);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Google OAuth callback
exports.googleCallback = async (req, res) => {
  try {
    // User is attached by passport
    const user = req.user;
    
    // Generate token
    const token = generateToken(user);

    // Redirect to frontend with token
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
  } catch (error) {
    console.error('Google callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
  }
};

// Get current user
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'email', 'name', 'role', 'created_at']
    });

    res.json({ user });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

