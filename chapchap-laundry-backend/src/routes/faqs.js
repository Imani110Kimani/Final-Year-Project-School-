import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware } from './auth.js';
import adminOnly from '../middleware/adminOnly.js';
const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const faqPath = path.join(__dirname, '../faq.json');

// Get all FAQs
router.get('/', async (req, res) => {
  try {
    const faqs = JSON.parse(fs.readFileSync(faqPath));
    res.json({ faqs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch FAQs' });
  }
});




// Add FAQ (admin only)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) return res.status(400).json({ error: 'Question and answer required' });
    const faqs = JSON.parse(fs.readFileSync(faqPath));
    const newFaq = { id: Date.now(), question, answer };
    faqs.push(newFaq);
    fs.writeFileSync(faqPath, JSON.stringify(faqs, null, 2));
    res.json({ faq: newFaq });
  } catch (err) {
    console.error('Failed to add FAQ:', err);
    res.status(500).json({ error: 'Failed to add FAQ', details: err.message });
  }
});

// Update FAQ (admin only)
router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { question, answer } = req.body;
    const faqs = JSON.parse(fs.readFileSync(faqPath));
    const idx = faqs.findIndex(f => f.id == req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'FAQ not found' });
    faqs[idx] = { ...faqs[idx], question, answer };
    fs.writeFileSync(faqPath, JSON.stringify(faqs, null, 2));
    res.json({ faq: faqs[idx] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update FAQ' });
  }
});

// Delete FAQ (admin only)
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const faqs = JSON.parse(fs.readFileSync(faqPath));
    const idx = faqs.findIndex(f => f.id == req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'FAQ not found' });
    faqs.splice(idx, 1);
    fs.writeFileSync(faqPath, JSON.stringify(faqs, null, 2));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete FAQ' });
  }
});

export default router;
