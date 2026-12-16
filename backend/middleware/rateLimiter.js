const { rateLimit } = require("express-rate-limit");

// Every request.
const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 250,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { msg: "Too many requests, please try again in a minute." },
});

// Logging in and registering: slows down password guessing. A login takes two requests
// (/prelogin and /login), so this allows about 15 attempts per 15 minutes per IP.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { msg: "Too many attempts, please try again later." },
});

module.exports = { rateLimiter, authLimiter };
