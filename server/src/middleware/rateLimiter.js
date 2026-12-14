const rateLimit = require('express-rate-limit');

// During local development and tests we do not want to hit limits.
const skipAll =
  process.env.DISABLE_RATE_LIMIT === 'true' &&
  ['development', 'test'].includes(process.env.NODE_ENV);

function passThrough(req, res, next) {
  next();
}

function makeLimiter({ windowMs, max, message }) {
  const limiter = rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

  return skipAll ? passThrough : limiter;
}

const authLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many attempts. Try again after 15 minutes.',
});

const resetLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many password reset requests. Try again later.',
});

const contactLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many messages sent. Try again later.',
});

module.exports = { authLimiter, resetLimiter, contactLimiter };
