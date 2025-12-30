
import express from 'express';
import { Order, User, Notification } from '../models/index.js';
import { stkPush } from '../utils/mpesa.js';
const router = express.Router();

// M-Pesa payment callback endpoint (ensure JSON body parsing)
router.post('/mpesa/callback', express.json(), async (req, res) => {
  try {
    // Safaricom sends callback as JSON in req.body
    const callback = req.body;
    // You may want to log the callback for debugging
    console.log('M-Pesa Callback:', JSON.stringify(callback, null, 2));

    // Extract result code and metadata
    const stkCallback = callback.Body?.stkCallback;
    if (!stkCallback) return res.status(400).json({ error: 'Invalid callback format' });

    const resultCode = stkCallback.ResultCode;
    const resultDesc = stkCallback.ResultDesc;
    const metadata = stkCallback.CallbackMetadata?.Item || [];

    // Extract phone and amount from metadata
    const phoneItem = metadata.find(i => i.Name === 'PhoneNumber');
    const amountItem = metadata.find(i => i.Name === 'Amount');
    const mpesaReceipt = metadata.find(i => i.Name === 'MpesaReceiptNumber');

    // Update order/payment status in DB if payment is successful
    console.log('Payment Result:', { resultCode, resultDesc, phone: phoneItem?.Value, amount: amountItem?.Value, mpesaReceipt: mpesaReceipt?.Value });

    if (resultCode === 0) {
      // Find the order by AccountReference (Order123) or by phone and status
      const accountRef = stkCallback?.CheckoutRequestID || null;
      let order = null;
      if (phoneItem?.Value) {
        order = await Order.findOne({ where: { status: 'Pending' }, order: [['createdAt', 'DESC']] });
      }
      if (order) {
        order.status = 'Completed';
        await order.save();
        console.log(`Order ${order.id} marked as Completed (paid)`);

        // Create dashboard notification for admin
        await Notification.create({
          message: `Payment received for Order #${order.id} (Ksh ${amountItem?.Value}). Mpesa Receipt: ${mpesaReceipt?.Value}`,
          type: 'announcement',
          recipients: 'admin',
          status: 'sent',
          sentAt: new Date()
        });
      } else {
        console.warn('No matching order found to mark as paid');
      }
    }
    // Respond to Safaricom with success
    res.json({ ResultCode: 0, ResultDesc: 'Received successfully' });
  } catch (err) {
    console.error(err); // Log error details for debugging
    res.status(500).json({ error: err.message });
  }
});

// POST /payments/mpesa
router.post('/mpesa', async (req, res) => {
  console.log('POST /payments/mpesa called', req.body); // Log entry and body
  try {
    const { orderId, phone } = req.body;
    console.log('orderId:', orderId, 'phone:', phone); // Log input

    if (!orderId || !phone) return res.status(400).json({ error: 'Order ID and phone are required' });
    const order = await Order.findByPk(orderId);
    console.log('order:', order); // Log order
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Update user's phone number if not set or different
    if (order.userId) {
      const user = await User.findByPk(order.userId);
      console.log('user:', user); // Log user
      if (user && (!user.phone || user.phone !== phone)) {
        user.phone = phone;
        await user.save();
        console.log('User phone updated');
      }
    }

    // Use order total or a fixed amount for demo
    const amount = 1; // Use 1 for sandbox testing
    const result = await stkPush({
      amount,
      phone,
      accountReference: `Order${order.id}`,
      transactionDesc: `Laundry payment for order ${order.id}`
    });
    console.log('stkPush result:', result); // Log result
    if (result.ResponseCode === '0') {
      res.json({ success: true, message: 'M-Pesa payment initiated. Check your phone to complete.', data: result });
    } else {
      res.status(400).json({ error: result.errorMessage || 'Failed to initiate payment', data: result });
    }
  } catch (err) {
    console.error('ERROR in /payments/mpesa:', err); // Log error details for debugging
    res.status(500).json({ error: err.message });
  }
});

export default router;