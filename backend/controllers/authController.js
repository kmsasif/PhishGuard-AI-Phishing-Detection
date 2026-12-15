const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SecurityLog = require('../models/SecurityLog');
const { getDBStatus } = require('../config/db');

// In-memory memory fallback store if MongoDB is offline
const memoryUsers = new Map();

// Seed initial demo users in memory
(async () => {
  const adminHash = await bcrypt.hash('Admin@123456', 10);
  const analystHash = await bcrypt.hash('Analyst@123456', 10);
  memoryUsers.set('admin@phishguard.ai', {
    _id: '662fd901a1e0b201f4c71001',
    name: 'Chief Security Officer',
    email: 'admin@phishguard.ai',
    password_hash: adminHash,
    role: 'ADMIN',
    created_at: new Date(),
  });
  memoryUsers.set('analyst@phishguard.ai', {
    _id: '662fd901a1e0b201f4c71002',
    name: 'Threat Analyst',
    email: 'analyst@phishguard.ai',
    password_hash: analystHash,
    role: 'USER',
    created_at: new Date(),
  });
})();

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || 'phishguard_super_secure_jwt_secret_key_2026_production',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @route   POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (getDBStatus()) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password_hash,
        role: normalizedEmail.includes('admin') ? 'ADMIN' : 'USER',
      });

      try {
        await SecurityLog.create({
          event_type: 'USER_REGISTERED',
          user_id: user._id,
          ip_address: req.ip,
          details: { email: user.email, role: user.role },
        });
      } catch (e) {}

      const token = generateToken(user);
      return res.status(201).json({
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } else {
      // Memory fallback
      if (memoryUsers.has(normalizedEmail)) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      }

      const password_hash = await bcrypt.hash(password, 10);
      const id = 'mem_' + Date.now();
      const newUser = {
        _id: id,
        id,
        name: name.trim(),
        email: normalizedEmail,
        password_hash,
        role: normalizedEmail.includes('admin') ? 'ADMIN' : 'USER',
        created_at: new Date(),
      };
      memoryUsers.set(normalizedEmail, newUser);

      const token = generateToken(newUser);
      return res.status(201).json({
        success: true,
        token,
        user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
      });
    }
  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during registration.' });
  }
};

// @route   POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    let user = null;
    let isMatch = false;

    if (getDBStatus()) {
      user = await User.findOne({ email: normalizedEmail });
      if (user) {
        isMatch = await user.matchPassword(password);
      }
    }

    // If not found in DB or DB offline, check memory store
    if (!user && memoryUsers.has(normalizedEmail)) {
      user = memoryUsers.get(normalizedEmail);
      isMatch = await bcrypt.compare(password, user.password_hash);
    }

    if (!user || !isMatch) {
      try {
        if (getDBStatus()) {
          await SecurityLog.create({
            event_type: 'LOGIN_FAILURE',
            ip_address: req.ip,
            details: { email: normalizedEmail },
          });
        }
      } catch (e) {}

      return res.status(401).json({ success: false, message: 'Invalid corporate credentials.' });
    }

    try {
      if (getDBStatus()) {
        await SecurityLog.create({
          event_type: 'LOGIN_SUCCESS',
          user_id: user._id,
          ip_address: req.ip,
          details: { email: user.email },
        });
      }
    } catch (e) {}

    const token = generateToken(user);
    return res.json({
      success: true,
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during authentication.' });
  }
};

// @route   GET /api/auth/profile
const getProfile = async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
};

module.exports = { register, login, getProfile };
