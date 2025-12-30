import express from 'express';
import { Order, User } from '../models/index.js';
import { authMiddleware } from '../routes/auth.js';
import adminOnly from '../middleware/adminOnly.js';
const router = express.Router();

// GET /analytics/summary (admin only)
router.get('/summary', authMiddleware, adminOnly, async (req, res) => {
  try {
    // Order volume
    const orderCount = await Order.count();
    // User count
    const userCount = await User.count();
    // Revenue (sum of all order totals)
    let revenue = null;
    try {
      revenue = await Order.sum('total');
    } catch (e) {
      revenue = null;
    }
    // Orders by status
    const ordersByStatus = await Order.findAll({
      attributes: ['status', [Order.sequelize.fn('COUNT', Order.sequelize.col('status')), 'count']],
      group: ['status']
    });
    // Users by role (if role field exists)
    let usersByRole = [];
    if (User.rawAttributes.role) {
      usersByRole = await User.findAll({
        attributes: ['role', [User.sequelize.fn('COUNT', User.sequelize.col('role')), 'count']],
        group: ['role']
      });
    }
    console.log('DEBUG ANALYTICS: orderCount =', orderCount, 'userCount =', userCount);
    res.json({
      orderCount,
      userCount,
      revenue,
      ordersByStatus,
      usersByRole
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics', details: err.message });
  }
});

export default router;
