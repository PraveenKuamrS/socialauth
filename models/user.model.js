const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
    default: null,
  },
  provider: {
    type: String,
    enum: ['google', 'facebook', 'local'],
    required: true,
  },
  providerId: {
    type: String,
    required: true,
    unique: true,
  },
  isEmailVerified: {
    type: Boolean,
    default: true, // Social logins are usually verified
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
  refreshTokens: [{
    token: String,
    expiresAt: Date,
    deviceInfo: {
      userAgent: String,
      ip: String,
    },
  }],
  metadata: {
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
}, {
  timestamps: true,
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ providerId: 1 });
userSchema.index({ 'refreshTokens.token': 1 });

module.exports = mongoose.model('User', userSchema);