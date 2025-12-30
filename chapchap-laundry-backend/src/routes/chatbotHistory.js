import express from 'express';
import { ChatMessage, User } from '../models/index.js';
import { authMiddleware } from './auth.js';
import adminOnly from '../middleware/adminOnly.js';
const router = express.Router();

// Get all chat messages (admin only, with optional unresolved filter)
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { unresolved } = req.query;
    const where = unresolved === 'true' ? { resolved: false } : {};
    const messages = await ChatMessage.findAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, attributes: ['id', 'name', 'email'] }
      ]
    });
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark a message as resolved (admin only)
router.put('/:id/resolve', authMiddleware, adminOnly, async (req, res) => {
  try {
    const msg = await ChatMessage.findByPk(req.params.id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    msg.resolved = true;
    await msg.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
