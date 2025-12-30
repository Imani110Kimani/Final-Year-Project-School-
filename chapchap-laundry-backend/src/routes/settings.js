import express from 'express';
import { Setting } from '../models/index.js';
import { authMiddleware } from './auth.js';
import adminOnly from '../middleware/adminOnly.js';
const router = express.Router();

// Get all settings (admin only)
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const settings = await Setting.findAll();
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update or create a setting (admin only)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { key, value } = req.body;
    let setting = await Setting.findByPk(key);
    if (setting) {
      setting.value = value;
      await setting.save();
    } else {
      setting = await Setting.create({ key, value });
    }
    res.json({ setting });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
