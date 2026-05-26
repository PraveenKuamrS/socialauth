const TokenService = require('../services/token.service');
const User = require('../models/user.model');
const { ApiError } = require('../utils/errorHandler');

const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'No token provided');
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    const { valid, decoded, error } = TokenService.verifyAccessToken(token);
    
    if (!valid) {
      if (error === 'jwt expired') {
        throw new ApiError(401, 'Token expired');
      }
      throw new ApiError(401, 'Invalid token');
    }
    
    // Check if user exists
    const user = await User.findById(decoded.userId).select('-refreshTokens');
    if (!user) {
      throw new ApiError(401, 'User not found');
    }
    
    // Attach user to request
    req.user = decoded;
    req.userData = user;
    
    next();
  } catch (error) {
    next(error);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const { valid, decoded } = TokenService.verifyAccessToken(token);
      
      if (valid) {
        req.user = decoded;
      }
    }
    
    next();
  } catch {
    next();
  }
};

module.exports = { authenticate, optionalAuth };