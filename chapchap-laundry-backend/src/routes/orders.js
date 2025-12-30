import jwt from 'jsonwebtoken';
import express from 'express';
import apiLimiter from '../middleware/rateLimiter.js';
import { Order, User, Price } from '../models/index.js';
import adminOnly from '../middleware/adminOnly.js';
import { body, validationResult } from 'express-validator';
import { sendEmail } from '../utils/email.js';
const router = express.Router();
// Log all incoming requests and their bodies
router.use((req, res, next) => {
  console.log(`[${req.method}] ${req.originalUrl} - body:`, req.body);
  next();
});

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Helper to map status int to string
function statusToString(status) {
  switch (status) {
    case 1: return 'Pending';
    case 2: return 'In Progress';
    case 3: return 'Completed';
    default: return 'Unknown';
  }
}

// Get all orders (admin only)
router.get('/', apiLimiter, authMiddleware, adminOnly, async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: User, as: 'User', attributes: ['id', 'name', 'email', 'role'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    if (orders.length > 0) {
      const firstOrder = orders[0].toJSON();
      console.log('[DEBUG] First order object:', firstOrder);
      console.log('[DEBUG] First order userId:', firstOrder.userId);
      // Manually fetch user by userId
      const user = await User.findByPk(firstOrder.userId);
      console.log('[DEBUG] User fetched by userId:', user ? user.toJSON() : user);
    } else {
      console.log('[DEBUG] No orders found');
    }
    // Map status to string for each order
    const mappedOrders = orders.map(order => {
      const o = order.toJSON();
      o.statusString = statusToString(o.status);
      return o;
    });
    res.json({ orders: mappedOrders });
  } catch (err) {
    console.error('GET /orders error:', err);
    res.status(500).json({ error: err.message });
  }
});


// Create order (authenticated)
router.post(
  '/',
  apiLimiter,
  authMiddleware,
  [
    body('service').notEmpty().withMessage('Service is required'),
    body('type').notEmpty().withMessage('Type is required'),
    body('date').isISO8601().withMessage('Date must be valid'),
    body('time').notEmpty().withMessage('Time is required'),
    body('location').notEmpty().withMessage('Location is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const { service, type, date, time, location } = req.body;
      // Use user ID from JWT
      const userId = req.user.id;
      // Fetch price for the service
      let price = null;
      try {
        const priceEntry = await Price.findOne({ where: { service } });
        if (priceEntry) price = priceEntry.price;
      } catch (err) {
        console.error('Error fetching price:', err);
      }
      const order = await Order.create({ userId, service, type, date, time, location, price });
      const o = order.toJSON();
      o.statusString = statusToString(o.status);
      res.json({ order: o });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// Get orders for user
router.get('/user/:userId', apiLimiter, async (req, res) => {
  try {
    const { date, status, type } = req.query;
    const where = { userId: req.params.userId };
    if (date) where.date = date;
    if (status) where.status = status;
    if (type) where.type = type;
    const orders = await Order.findAll({ where });
    const mappedOrders = orders.map(order => {
      const o = order.toJSON();
      o.statusString = statusToString(o.status);
      return o;
    });
    res.json({ orders: mappedOrders });
  } catch (err) {
    res.status(400).json({ error: 'Bad Request', message: err.message, code: 'ORDER_ERROR' });
  }
});

// Get a single order by ID
router.get('/:id', apiLimiter, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: [{ model: User, as: 'User' }] });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const o = order.toJSON();
    o.statusString = statusToString(o.status);
    res.json({ order: o });
  } catch (err) {
    res.status(400).json({ error: 'Bad Request', message: err.message, code: 'ORDER_ERROR' });
  }
});

// Update order status

router.put('/:id', apiLimiter, authMiddleware, adminOnly, async (req, res) => {
  try {
    // Validate and parse status
    let status = parseInt(req.body.status, 10);
    if (![1, 2, 3].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value. Must be 1, 2, or 3.' });
    }
    // Find order
    const order = await Order.findByPk(req.params.id, { include: [{ model: User, as: 'User' }] });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    order.status = status;
    // If status is completed, capture the amount and send emails
    let emailSent = false;
    let emailError = null;
    if (status === 3) {
      order.completedAmount = order.price;
      // Send emails automatically when completed
      try {
        const userEmail = order.User ? order.User.email : null;
        if (userEmail) {
          // Redesigned completion email with celebration
          const completedHtml = `
            <div style="font-family: Arial, sans-serif; color: #222; max-width: 520px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px; padding: 32px; background: #f8fcfa;">
              <div style="text-align:center; margin-bottom: 18px;">
                <span style="font-size:48px;">🎉</span>
                <h2 style="color:#1890ff; margin: 8px 0 0 0;">Congratulations!</h2>
              </div>
              <h3 style="color:#222;">Hi ${order.User.name || 'Customer'},</h3>
              <p style="font-size:17px;">Your laundry order <strong>#${order.id}</strong> is <span style='color:#27ae60;font-weight:bold;'>COMPLETED</span>!</p>
              <ul style="font-size:15px; color:#444; margin-bottom:18px;">
                <li><strong>Service:</strong> ${order.service}</li>
                <li><strong>Type:</strong> ${order.type}</li>
                <li><strong>Date:</strong> ${order.date}</li>
                <li><strong>Time:</strong> ${order.time}</li>
                <li><strong>Location:</strong> ${order.location}</li>
              </ul>
              <div style="background:#eafaf1; border-radius:8px; padding:16px; text-align:center; margin-bottom:18px;">
                <span style="font-size:22px; color:#27ae60; font-weight:bold;">Thank you for choosing ChapChap Laundry! 🧺</span>
              </div>
              <div style="margin-top:18px; color:#888; font-size:14px;">For support, reply to this email or contact us via the portal.</div>
            </div>
          `;
          await sendEmail(userEmail, '🎉 Your Laundry Order is Complete!', completedHtml);

          // Redesigned invoice email with real invoice structure and Pay Now button
          const payUrl = `http://localhost:3000/pay?orderId=${order.id}`;
          let amountDue = 'N/A';
          if (order.price && !isNaN(Number(order.price))) {
            amountDue = Number(order.price).toLocaleString();
          }
          const invoiceHtml = `
            <div style="font-family: Arial, sans-serif; color: #222; max-width: 520px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px; padding: 32px; background: #fafcff;">
              <h2 style="color:#1890ff; text-align:center;">ChapChap Laundry Invoice</h2>
              <p style="font-size:16px;">Hi ${order.User.name || 'Customer'},</p>
              <p style="font-size:15px;">Thank you for using ChapChap Laundry. Here is your invoice for order <strong>#${order.id}</strong>:</p>
              <table style="width:100%; border-collapse:collapse; margin:18px 0;">
                <tr><td style="padding:6px 0;"><strong>Service:</strong></td><td>${order.service}</td></tr>
                <tr><td style="padding:6px 0;"><strong>Type:</strong></td><td>${order.type}</td></tr>
                <tr><td style="padding:6px 0;"><strong>Date:</strong></td><td>${order.date}</td></tr>
                <tr><td style="padding:6px 0;"><strong>Location:</strong></td><td>${order.location}</td></tr>
                <tr><td style="padding:6px 0;"><strong>Amount Due:</strong></td><td><span style='color:#1890ff; font-weight:bold;'>Ksh ${amountDue}</span></td></tr>
              </table>
              <div style="text-align:center; margin: 24px 0;">
                <a href="${payUrl}" style="display:inline-block; padding:14px 36px; background:#1890ff; color:#fff; border-radius:8px; text-decoration:none; font-size:18px; font-weight:bold;">Pay Now</a>
              </div>
              <div style="margin-top:18px; color:#888; font-size:14px; text-align:center;">For support, reply to this email or contact us via the portal.</div>
              ${amountDue === 'N/A' ? `<div style='color:#e67e22; text-align:center; margin-top:10px;'>Please contact support to confirm your invoice amount.</div>` : ''}
            </div>
          `;
          await sendEmail(userEmail, '🧾 Invoice for Your Laundry Order', invoiceHtml);
          emailSent = true;
        }
      } catch (err) {
        console.error('Error sending completion/invoice emails:', err);
        emailError = err && err.message ? err.message : String(err);
      }
    }
    // Optionally update paidAmount if provided
    if (req.body.paidAmount !== undefined) {
      order.paidAmount = req.body.paidAmount;
    }
    await order.save();
    // Always return statusString for frontend
    const o = order.toJSON();
    o.statusString = statusToString(order.status);
    o.emailSent = emailSent;
    if (emailError) o.emailError = emailError;
    res.json({ order: o });
  } catch (err) {
    console.error('PUT /orders/:id error:', err);
    res.status(500).json({ error: 'Failed to update order status', details: err.message });
  }
});

// Manual email sending endpoint (admin only)
router.post('/:id/send-email', apiLimiter, authMiddleware, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: [{ model: User, as: 'User' }] });
    if (!order) {
      console.error(`[SEND EMAIL] Order not found for id: ${req.params.id}`);
      return res.status(404).json({ error: 'Order not found', details: `No order with id ${req.params.id}` });
    }
    if (order.status !== 3) {
      console.error(`[SEND EMAIL] Order ${order.id} status is not completed. Status: ${order.status}`);
      return res.status(400).json({ error: 'Order is not completed.', details: `Order status is ${order.status}` });
    }
    // Redesigned completion email with celebration
    const completedHtml = `
      <div style="font-family: Arial, sans-serif; color: #222; max-width: 520px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px; padding: 32px; background: #f8fcfa;">
        <div style="text-align:center; margin-bottom: 18px;">
          <span style="font-size:48px;">🎉</span>
          <h2 style="color:#1890ff; margin: 8px 0 0 0;">Congratulations!</h2>
        </div>
        <h3 style="color:#222;">Hi ${order.User.name || 'Customer'},</h3>
        <p style="font-size:17px;">Your laundry order <strong>#${order.id}</strong> is <span style='color:#27ae60;font-weight:bold;'>COMPLETED</span>!</p>
        <ul style="font-size:15px; color:#444; margin-bottom:18px;">
          <li><strong>Service:</strong> ${order.service}</li>
          <li><strong>Type:</strong> ${order.type}</li>
          <li><strong>Date:</strong> ${order.date}</li>
          <li><strong>Time:</strong> ${order.time}</li>
          <li><strong>Location:</strong> ${order.location}</li>
        </ul>
        <div style="background:#eafaf1; border-radius:8px; padding:16px; text-align:center; margin-bottom:18px;">
          <span style="font-size:22px; color:#27ae60; font-weight:bold;">Thank you for choosing ChapChap Laundry! 🧺</span>
        </div>
        <div style="margin-top:18px; color:#888; font-size:14px;">For support, reply to this email or contact us via the portal.</div>
      </div>
    `;
    await sendEmail(userEmail, '🎉 Your Laundry Order is Complete!', completedHtml);

    // Redesigned invoice email with real invoice structure and Pay Now button
    const payUrl = `http://localhost:3000/pay?orderId=${order.id}`;
    const invoiceHtml = `
      <div style="font-family: Arial, sans-serif; color: #222; max-width: 520px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px; padding: 32px; background: #fafcff;">
        <h2 style="color:#1890ff; text-align:center;">ChapChap Laundry Invoice</h2>
        <p style="font-size:16px;">Hi ${order.User.name || 'Customer'},</p>
        <p style="font-size:15px;">Thank you for using ChapChap Laundry. Here is your invoice for order <strong>#${order.id}</strong>:</p>
        <table style="width:100%; border-collapse:collapse; margin:18px 0;">
          <tr><td style="padding:6px 0;"><strong>Service:</strong></td><td>${order.service}</td></tr>
          <tr><td style="padding:6px 0;"><strong>Type:</strong></td><td>${order.type}</td></tr>
          <tr><td style="padding:6px 0;"><strong>Date:</strong></td><td>${order.date}</td></tr>
          <tr><td style="padding:6px 0;"><strong>Location:</strong></td><td>${order.location}</td></tr>
          <tr><td style="padding:6px 0;"><strong>Amount Due:</strong></td><td><span style='color:#1890ff; font-weight:bold;'>Ksh ${order.price || 'N/A'}</span></td></tr>
        </table>
        <div style="text-align:center; margin: 24px 0;">
          <a href="${payUrl}" style="display:inline-block; padding:14px 36px; background:#1890ff; color:#fff; border-radius:8px; text-decoration:none; font-size:18px; font-weight:bold;">Pay Now</a>
        </div>
        <div style="margin-top:18px; color:#888; font-size:14px; text-align:center;">For support, reply to this email or contact us via the portal.</div>
      </div>
    `;
    await sendEmail(userEmail, '🧾 Invoice for Your Laundry Order', invoiceHtml);

    res.json({ success: true, message: 'Completion and invoice emails sent to user.' });
  } catch (err) {
    console.error('POST /orders/:id/send-email error:', err);
    res.status(500).json({ error: 'Failed to send email', details: err.message });
  }
});

export default router;
