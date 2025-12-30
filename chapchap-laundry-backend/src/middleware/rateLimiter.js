import rateLimit from 'express-rate-limit';

// Limit each IP to 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    error: 'Too Many Requests',
    message: 'You have exceeded the request limit. Please try again later.',
    code: 'RATE_LIMIT'
  }
});

export default apiLimiter;
