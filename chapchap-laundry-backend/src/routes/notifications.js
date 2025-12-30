import express from 'express';
import { Notification, User } from '../models/index.js';
import { sendEmail } from '../utils/email.js';
import { authMiddleware } from './auth.js';
import adminOnly from '../middleware/adminOnly.js';
const router = express.Router();

// Get all notifications/logs (admin only)
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const notifications = await Notification.findAll({ order: [['sentAt', 'DESC']] });
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send notification (admin only)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { message, type, recipients } = req.body;
    let status = 'sent';
    let recipientList = [];
    if (recipients === 'all') {
      const users = await User.findAll();
      recipientList = users.map(u => u.email);
    } else if (Array.isArray(recipients)) {
      recipientList = recipients;
    } else {
      recipientList = [recipients];
    }
    // For now, only email is implemented
    if (type === 'email') {
      for (const email of recipientList) {
        try {
          await sendEmail(email, 'Notification', message);
        } catch (e) {
          status = 'failed';
        }
      }
    }
    await Notification.create({ message, type, recipients: Array.isArray(recipients) ? recipients.join(',') : recipients, status });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
