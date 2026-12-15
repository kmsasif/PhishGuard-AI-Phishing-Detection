const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Security bearer token missing.',
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'phishguard_super_secure_jwt_secret_key_2026_production'
    );

    // If database is connected, look up User; otherwise use decoded token payload
    try {
      const user = await User.findById(decoded.id).select('-password_hash');
      if (user) {
        req.user = user;
        return next();
      }
    } catch (e) {
      // Database offline fallback
    }

    req.user = {
      _id: decoded.id,
      id: decoded.id,
      name: decoded.name || 'Analyst',
      email: decoded.email,
      role: decoded.role || 'USER',
    };
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token.',
    });
  }
};

// Optional auth: attaches req.user if valid token provided, but doesn't reject if not
const optionalAuth = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'phishguard_super_secure_jwt_secret_key_2026_production'
      );
      try {
        const user = await User.findById(decoded.id).select('-password_hash');
        if (user) req.user = user;
        else req.user = { _id: decoded.id, id: decoded.id, name: decoded.name, email: decoded.email, role: decoded.role };
      } catch (e) {
        req.user = { _id: decoded.id, id: decoded.id, name: decoded.name, email: decoded.email, role: decoded.role };
      }
    } catch (err) {
      // Ignore token parse failure for optional auth
    }
  }
  next();
};

module.exports = { protect, optionalAuth };
