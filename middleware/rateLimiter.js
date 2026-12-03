const rateLimit = require('express-rate-limit');

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });

exports.apiLimiter = make(15 * 60 * 1000, 500, 'Too many requests, please slow down.');
exports.authLimiter = make(15 * 60 * 1000, 30, 'Too many login attempts, try again later.');
exports.chatLimiter = make(60 * 1000, 20, 'You are sending messages too quickly. Wait a moment.');