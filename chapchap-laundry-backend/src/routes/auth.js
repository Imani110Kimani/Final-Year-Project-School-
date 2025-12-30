
import express from 'express';
const router = express.Router();
import apiLimiter from '../middleware/rateLimiter.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import crypto from 'crypto';
import { sendEmail } from '../utils/email.js';
const RESET_TOKEN_EXPIRY = 1000 * 60 * 30; // 30 minutes
import { body, validationResult } from 'express-validator';
import adminOnly from '../middleware/adminOnly.js';

// Middleware to verify JWT and attach user to request
const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized', message: 'No token provided', code: 'NO_TOKEN' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(404).json({ error: 'Not Found', message: 'User not found', code: 'USER_NOT_FOUND' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid token', code: 'INVALID_TOKEN' });
  }
};

// ...existing code...

// Get all users (admin only)
router.get('/users', apiLimiter, authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.findAll();
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user role (admin only)
router.put('/users/:id/role', apiLimiter, authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { role } = req.body;
    if (!role || !['admin', 'customer'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    user.role = role;
    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Delete user (admin only)
router.delete('/users/:id', apiLimiter, authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.destroy();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Confirm password reset
router.post(
  '/reset-password/confirm',
  apiLimiter,
  [
    body('token').notEmpty().withMessage('Token required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { token, password } = req.body;
    const user = await User.findOne({ where: { resetToken: token } });
    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired token.' });
    }
    user.password = await bcrypt.hash(password, 10);
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();
    res.json({ message: 'Password has been reset.' });
  }
);

// Password reset request
router.post(
  '/reset-password',
  apiLimiter,
  [body('email').isEmail().withMessage('Valid email required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: 'No user with that email.' });
    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    user.resetToken = token;
    user.resetTokenExpiry = Date.now() + RESET_TOKEN_EXPIRY;
    await user.save();
    // Send email
    const resetUrl = `http://localhost:3000/reset-password?token=${token}`;
    await sendEmail(user.email, 'Password Reset', `Click to reset: ${resetUrl}`);
    res.json({ message: 'Reset email sent.' });
  }
);




// Update user profile
router.put('/profile', apiLimiter, authMiddleware, async (req, res) => {
  try {
    const { name, email, address, password, phone, current } = req.body;
    const user = req.user;
    if (name) user.name = name;
    if (email) user.email = email;
    if (address !== undefined) user.address = address;
    if (phone !== undefined) user.phone = phone;
    if (password) {
      if (!current) {
  return res.status(400).json({ error: 'Bad Request', message: 'Current password required.', code: 'CURRENT_PASSWORD_REQUIRED' });
      }
      const valid = await bcrypt.compare(current, user.password);
      if (!valid) {
  return res.status(400).json({ error: 'Bad Request', message: 'Current password is incorrect.', code: 'CURRENT_PASSWORD_INCORRECT' });
      }
      user.password = await bcrypt.hash(password, 10);
    }
    await user.save();
    res.json({ user });
  } catch (err) {
  res.status(400).json({ error: 'Bad Request', message: err.message, code: 'PROFILE_UPDATE_ERROR' });
  }
});

// Get current user info
router.get('/me', apiLimiter, authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

// Register
router.post('/register', apiLimiter, async (req, res) => {
  console.log('Register request received:', req.body);
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      console.error('Missing fields:', { name, email, password });
  return res.status(400).json({ error: 'Bad Request', message: 'Name, email, and password are required.', code: 'REGISTRATION_FIELDS_MISSING' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    // Generate JWT token for new user
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user });
  } catch (err) {
    console.error('Registration error:', err);
  res.status(400).json({ error: 'Bad Request', message: err.message, code: 'REGISTRATION_ERROR' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt:', { email, password });
    const user = await User.findOne({ where: { email } });
    console.log('User found:', user ? { email: user.email, role: user.role, password: user.password } : null);
    if (!user) return res.status(404).json({ error: 'Not Found', message: 'User not found', code: 'USER_NOT_FOUND' });
    const match = await bcrypt.compare(password, user.password);
    console.log('Password match:', match);
    if (!match) return res.status(401).json({ error: 'Unauthorized', message: 'Invalid password', code: 'INVALID_PASSWORD' });
    // Remove role from JWT payload
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(400).json({ error: 'Bad Request', message: err.message, code: 'LOGIN_ERROR' });
  }
});

export { authMiddleware };
export default router;
