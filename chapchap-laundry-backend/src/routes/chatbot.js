import express from 'express';
import { User } from '../models/index.js';
import { getChatbotReply } from '../utils/chatbot.js';
const router = express.Router();

// GET /chatbot/message (for browser testing only)
router.get('/message', (req, res) => {
  res.json({ message: 'Chatbot endpoint is working. Please use POST to send messages.' });
});

// In-memory state for multi-step order (for demo; use Redis/db for production)
const orderState = {};

// Helper: create order in DB
async function createOrder({ service, type, date, time, location, userId }) {
  const { Order } = await import('../models/index.js');
  return Order.create({ userId, service, type, date, time, location });
}

// Helper: check if message is a pickup/order intent
function isPickupIntent(msg) {
  const text = msg.toLowerCase();
  return text.includes('pickup') || text.includes('pick up') || text.includes('collect') || text.includes('laundry') || text.includes('order');
}

// Required steps for order, with clear question prompts
const orderSteps = [
  { key: 'service', prompt: 'What laundry service do you need?\nOptions: Wash & Fold, Dry Cleaning, Ironing, Room Service' },
  { key: 'type', prompt: 'What type of items?\nOptions: Clothes, Bedding, Shoes, Other' },
  { key: 'date', prompt: 'On what date should we pick up your laundry? (Please reply in YYYY-MM-DD format)' },
  { key: 'time', prompt: 'At what time should we pick up?\nOptions: 08:00 AM, 10:00 AM, 12:00 PM, 02:00 PM, 04:00 PM, 06:00 PM' },
  { key: 'location', prompt: 'Where should we pick up your laundry?\nOptions: Chiromo Hostels, Qwetu Residence, Qejani Residence, Other' },
];

router.post('/message', async (req, res) => {
  try {
    const { message, userId } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    // If user is in order flow, always ask for each detail one by one
    if (userId && orderState[userId] && orderState[userId].step < orderSteps.length) {
      const stepIdx = orderState[userId].step;
      const stepKey = orderSteps[stepIdx].key;
      // Save the user's answer for the current step
      orderState[userId].data[stepKey] = message;
      console.log(`[Chatbot] User ${userId} answered step '${stepKey}':`, message);
      orderState[userId].step++;
      // If all info collected, validate and create order
      if (orderState[userId].step === orderSteps.length) {
        const orderData = { ...orderState[userId].data, userId };
        console.log('[Chatbot] Attempting to create order with data:', orderData);
        // Basic validation
        const missing = orderSteps.filter(s => !orderData[s.key]);
        if (missing.length > 0) {
          console.log('[Chatbot] Missing fields:', missing.map(m => m.key));
          delete orderState[userId];
          return res.json({ reply: 'Sorry, some information was missing. Please start again.' });
        }
        try {
          const created = await createOrder(orderData);
          console.log('[Chatbot] Order created:', created && created.id);
          delete orderState[userId];
          return res.json({ reply: 'Your pickup has been scheduled! Thank you for using ChapChap Laundry.' });
        } catch (err) {
          console.error('[Chatbot] Order creation error:', err);
          delete orderState[userId];
          return res.json({ reply: 'Sorry, there was a problem scheduling your pickup. Please try again.' });
        }
      } else {
        // Ask the next question in the flow
        const nextPrompt = orderSteps[orderState[userId].step].prompt;
        return res.json({ reply: nextPrompt });
      }
    }

    // If pickup intent detected, start order flow
    if (isPickupIntent(message)) {
      if (!userId) return res.json({ reply: 'Please log in to schedule a pickup.' });
      orderState[userId] = { step: 0, data: {} };
      return res.json({ reply: orderSteps[0].prompt });
    }

    // Otherwise, fallback to Rasa or default reply
    const result = await getChatbotReply(message, { userId });
    const replyText = result.reply;
    res.json({ reply: replyText });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
