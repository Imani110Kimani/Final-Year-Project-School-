import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { httpLogger, appLogger } from './middleware/logger.js';
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(httpLogger);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'ChapChap Laundry API is running.' });
});


import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import priceRoutes from './routes/prices.js';
import paymentRoutes from './routes/payments.js';
import faqsRoutes from './routes/faqs.js';
import chatbotRoutes from './routes/chatbot.js';
import analyticsRoutes from './routes/analytics.js';
import profilePicUploadRoutes from './routes/profilePicUpload.js';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));


app.use('/auth', authRoutes);
app.use('/auth', profilePicUploadRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/prices', priceRoutes);
app.use('/payments', paymentRoutes);
app.use('/faqs', faqsRoutes);
app.use('/chatbot', chatbotRoutes);

app.listen(PORT, () => {
  appLogger.info(`Server running on port ${PORT}`);
  console.log(`Server running on port ${PORT}`);
});
