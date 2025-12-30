import express from 'express';
import { Price } from '../models/index.js';
const router = express.Router();

// Get all prices
router.get('/', async (req, res) => {
  try {
    const prices = await Price.findAll();
    res.json({ prices });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Add or update price (admin only)
router.post('/', async (req, res) => {
  try {
    const { service, price } = req.body;
    let record = await Price.findOne({ where: { service } });
    if (record) {
      record.price = price;
      await record.save();
    } else {
      record = await Price.create({ service, price });
    }
    res.json({ price: record });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Delete price (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const price = await Price.findByPk(req.params.id);
    if (!price) return res.status(404).json({ error: 'Price not found' });
    await price.destroy();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
