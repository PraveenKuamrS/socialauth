const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validateRefreshToken } = require('../utils/validators');
const rateLimit = require('express-rate-limit');
const config = require('../config');

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: config.RATE_LIMIT.WINDOW_MS,
  max: config.RATE_LIMIT.MAX_REQUESTS,
  message: 'Too many authentication attempts, please try again later.',
});

// Google OAuth routes
router.get('/google/url', authLimiter, AuthController.getGoogleAuthUrl);
router.get('/google/callback', authLimiter, AuthController.googleCallback);

// Facebook OAuth routes
router.get('/facebook/url', authLimiter, AuthController.getFacebookAuthUrl);
router.get('/facebook/callback', authLimiter, AuthController.facebookCallback);

// Mobile/Direct token handling
router.post('/mobile', authLimiter, AuthController.handleMobileToken);

// Token management
router.post('/refresh', authLimiter, validateRefreshToken, AuthController.refreshToken);
router.post('/logout', authenticate, AuthController.logout);

// User info (protected)
router.get('/me', authenticate, AuthController.getCurrentUser);

module.exports = router;