import express from 'express';
import apiLimiter from '../middleware/rateLimiter.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from '../models/index.js';
import { authMiddleware } from './auth.js';
const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, req.user.id + '_profile' + ext);
  }
});
const upload = multer({ storage });

import { body, validationResult } from 'express-validator';

// Profile picture upload route
router.post(
  '/profile-pic',
  apiLimiter,
  authMiddleware,
  upload.single('profilePic'),
  [body('profilePic').custom((value, { req }) => !!req.file).withMessage('Profile picture file is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    if (!req.file) {
    return res.status(400).json({ error: 'Bad Request', message: 'No file uploaded', code: 'NO_FILE_UPLOADED' });
    }
    // Save file path to user profile
    const user = req.user;
    user.profilePic = '/uploads/' + req.file.filename;
    await user.save();
    res.json({ url: user.profilePic });
  }
);

export default router;
