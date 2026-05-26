require('dotenv').config();

module.exports = {
  // Server Config
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // JWT Config
  JWT: {
    ACCESS_TOKEN_SECRET: process.env.JWT_ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.JWT_REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRY: '15m', // 15 minutes
    REFRESH_TOKEN_EXPIRY: '7d',  // 7 days
  },
  
  // Google OAuth
  GOOGLE: {
    CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/v1/auth/google/callback',
    SCOPES: ['profile', 'email'],
  },
  
  // Facebook OAuth
  FACEBOOK: {
    APP_ID: process.env.FACEBOOK_APP_ID,
    APP_SECRET: process.env.FACEBOOK_APP_SECRET,
    REDIRECT_URI: process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:5000/api/v1/auth/facebook/callback',
    GRAPH_API_VERSION: 'v18.0',
    SCOPES: ['email', 'public_profile'],
  },
  
  // Security
  CORS_ORIGIN: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  RATE_LIMIT: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },
  
  // Database
  DATABASE_URL: process.env.DATABASE_URL,
  
  // Redis (for session management)
  REDIS_URL: process.env.REDIS_URL,
};