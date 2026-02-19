/**
 * authController.js — Handles user authentication
 */

const db = require('../models/mockDb');
const { generateToken } = require('../middleware/auth');

/**
 * POST /api/auth/login
 * Authenticates a user and returns a token
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = db.findUserByEmail(email.toLowerCase().trim());
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user.id);
    const { password: _, ...safeUser } = user; // exclude password from response

    res.json({
      success: true,
      message: 'Login successful',
      data: { token, user: safeUser },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
}

/**
 * GET /api/auth/me
 * Returns current user profile
 */
async function getMe(req, res) {
  const { password: _, ...safeUser } = req.user;
  res.json({ success: true, data: safeUser });
}

module.exports = { login, getMe };
