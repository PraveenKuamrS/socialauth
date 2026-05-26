const User = require('../models/user.model');
const TokenService = require('../services/token.service');
const GoogleService = require('../services/google.service');
const FacebookService = require('../services/facebook.service');
const { catchAsync } = require('../utils/errorHandler');
const logger = require('../utils/logger');

class AuthController {
  /**
   * Get Google OAuth URL
   */
  getGoogleAuthUrl = catchAsync(async (req, res) => {
    const url = GoogleService.getAuthUrl();
    res.json({
      success: true,
      data: { url },
    });
  });

  /**
   * Google OAuth Callback
   */
  googleCallback = catchAsync(async (req, res) => {
    const { code } = req.query;
    
    if (!code) {
      throw new Error('Authorization code is required');
    }
    
    // Get user data from Google
    const userData = await GoogleService.getGoogleUser(code);
    
    // Find or create user
    const user = await this.findOrCreateUser(userData);
    
    // Generate tokens
    const refreshTokenDoc = TokenService.generateRefreshToken(user._id, {
      userAgent: req.userAgent,
      ip: req.ip,
    });
    
    // Save refresh token
    user.refreshTokens.push(refreshTokenDoc);
    await user.save();
    
    // Generate response
    const tokenResponse = TokenService.generateTokenResponse(user, refreshTokenDoc);
    
    // Redirect back to frontend with token data
    const redirectUrl = new URL('http://localhost:5000/');
    redirectUrl.searchParams.append('token', tokenResponse.accessToken);
    redirectUrl.searchParams.append('refreshToken', tokenResponse.refreshToken);
    redirectUrl.searchParams.append('user', JSON.stringify(tokenResponse.user));
    redirectUrl.searchParams.append('provider', 'google');
    
    res.redirect(redirectUrl.toString());
  });

  /**
   * Get Facebook OAuth URL
   */
  getFacebookAuthUrl = catchAsync(async (req, res) => {
    const url = FacebookService.getAuthUrl();
    res.json({
      success: true,
      data: { url },
    });
  });

  /**
   * Facebook OAuth Callback
   */
  facebookCallback = catchAsync(async (req, res) => {
    const { code } = req.query;
    
    if (!code) {
      throw new Error('Authorization code is required');
    }
    
    // Get user data from Facebook
    const userData = await FacebookService.getFacebookUser(code);
    
    // Find or create user
    const user = await this.findOrCreateUser(userData);
    
    // Generate tokens
    const refreshTokenDoc = TokenService.generateRefreshToken(user._id, {
      userAgent: req.userAgent,
      ip: req.ip,
    });
    
    // Save refresh token
    user.refreshTokens.push(refreshTokenDoc);
    await user.save();
    
    // Generate response
    const tokenResponse = TokenService.generateTokenResponse(user, refreshTokenDoc);
    
    // Redirect back to frontend with token data
    const redirectUrl = new URL('http://localhost:5000/');
    redirectUrl.searchParams.append('token', tokenResponse.accessToken);
    redirectUrl.searchParams.append('refreshToken', tokenResponse.refreshToken);
    redirectUrl.searchParams.append('user', JSON.stringify(tokenResponse.user));
    redirectUrl.searchParams.append('provider', 'facebook');
    
    res.redirect(redirectUrl.toString());
  });

  /**
   * Refresh Access Token
   */
  refreshToken = catchAsync(async (req, res) => {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      throw new Error('Refresh token is required');
    }
    
    // Find user with this refresh token
    const user = await User.findOne({
      'refreshTokens.token': refreshToken,
      'refreshTokens.expiresAt': { $gt: new Date() },
    });
    
    if (!user) {
      throw new Error('Invalid or expired refresh token');
    }
    
    // Find the specific token document
    const tokenDoc = user.refreshTokens.find(t => t.token === refreshToken);
    
    // Generate new tokens
    const newRefreshTokenDoc = TokenService.generateRefreshToken(user._id, tokenDoc.deviceInfo);
    
    // Remove old refresh token and add new one
    user.refreshTokens = user.refreshTokens.filter(t => t.token !== refreshToken);
    user.refreshTokens.push(newRefreshTokenDoc);
    await user.save();
    
    // Generate new access token
    const newAccessToken = TokenService.generateAccessToken(user._id, user.email);
    
    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshTokenDoc.token,
        expiresIn: 900,
        tokenType: 'Bearer',
      },
    });
  });

  /**
   * Logout
   */
  logout = catchAsync(async (req, res) => {
    const { refreshToken } = req.body;
    const userId = req.user.userId; // From auth middleware
    
    if (refreshToken) {
      await User.findByIdAndUpdate(userId, {
        $pull: { refreshTokens: { token: refreshToken } },
      });
    } else {
      // Remove all refresh tokens for this device/IP combination
      await User.findByIdAndUpdate(userId, {
        $pull: { refreshTokens: { 'deviceInfo.ip': req.ip } },
      });
    }
    
    res.json({
      success: true,
      message: 'Successfully logged out',
    });
  });

  /**
   * Get Current User
   */
  getCurrentUser = catchAsync(async (req, res) => {
    const user = await User.findById(req.user.userId).select('-refreshTokens');
    
    res.json({
      success: true,
      data: { user },
    });
  });

  /**
   * Handle Mobile/Frontend Direct Tokens
   */
  handleMobileToken = catchAsync(async (req, res) => {
    const { provider, token } = req.body;
    
    let userData;
    
    if (provider === 'google') {
      const result = await GoogleService.validateIdToken(token);
      if (!result.valid) throw new Error('Invalid Google token');
      userData = result.user;
    } else if (provider === 'facebook') {
      const result = await FacebookService.validateAccessToken(token);
      if (!result.valid) throw new Error('Invalid Facebook token');
      userData = result.user;
    } else {
      throw new Error('Invalid provider');
    }
    
    // Find or create user
    const user = await this.findOrCreateUser(userData);
    
    // Generate tokens
    const refreshTokenDoc = TokenService.generateRefreshToken(user._id, {
      userAgent: req.userAgent,
      ip: req.ip,
    });
    
    user.refreshTokens.push(refreshTokenDoc);
    await user.save();
    
    const tokenResponse = TokenService.generateTokenResponse(user, refreshTokenDoc);
    
    res.json({
      success: true,
      message: `Successfully authenticated with ${provider}`,
      data: tokenResponse,
    });
  });

  /**
   * Helper: Find or create user
   */
  async findOrCreateUser(userData) {
    let user = await User.findOne({
      $or: [
        { providerId: userData.providerId },
        { email: userData.email },
      ],
    });
    
    if (user) {
      // Update existing user
      user.name = userData.name;
      user.avatar = userData.avatar || user.avatar;
      user.lastLogin = new Date();
      user.isEmailVerified = userData.isEmailVerified;
      user.provider = userData.provider;
      user.providerId = userData.providerId;
      
      await user.save();
      
      logger.info(`User logged in: ${user.email} via ${userData.provider}`);
    } else {
      // Create new user
      user = await User.create({
        ...userData,
        lastLogin: new Date(),
      });
      
      logger.info(`New user created: ${user.email} via ${userData.provider}`);
    }
    
    return user;
  }
}

module.exports = new AuthController();