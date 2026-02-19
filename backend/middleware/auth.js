/**
 * auth.js — Simple JWT-like auth middleware (using mock tokens for demo)
 * Replace with real JWT verification in production
 */

const db = require('../models/mockDb');

// Simple mock token store: userId -> token
const tokenStore = new Map();

/**
 * Generate a simple mock token
 */
function generateToken(userId) {
  const token = `farmx_${userId}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  tokenStore.set(token, userId);
  return token;
}

/**
 * Verify token and attach user to request
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  const userId = tokenStore.get(token);
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(401).json({ success: false, message: 'User not found' });
  }
  req.user = user;
  next();
}

/**
 * Role-based authorization
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied: insufficient permissions' });
    }
    next();
  };
}

module.exports = { generateToken, authenticate, authorize };
