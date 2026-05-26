const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config');

class TokenService {
  /**
   * Generate access token (short-lived)
   */
  static generateAccessToken(userId, email) {
    return jwt.sign(
      { userId, email, type: 'access' },
      config.JWT.ACCESS_TOKEN_SECRET,
      { expiresIn: config.JWT.ACCESS_TOKEN_EXPIRY }
    );
  }

  /**
   * Generate refresh token (long-lived)
   */
  static generateRefreshToken(userId, deviceInfo = {}) {
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    
    return {
      token: refreshToken,
      expiresAt,
      deviceInfo,
    };
  }

  /**
   * Verify access token
   */
  static verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, config.JWT.ACCESS_TOKEN_SECRET);
      return { valid: true, decoded };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  /**
   * Verify refresh token (cryptographic)
   */
  static verifyRefreshToken(storedToken, providedToken) {
    return crypto.timingSafeEqual(
      Buffer.from(storedToken),
      Buffer.from(providedToken)
    );
  }

  /**
   * Generate token response
   */
  static generateTokenResponse(user, refreshTokenDoc) {
    const accessToken = this.generateAccessToken(user._id, user.email);
    
    return {
      accessToken,
      refreshToken: refreshTokenDoc.token,
      expiresIn: 900, // 15 minutes in seconds
      tokenType: 'Bearer',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
      },
    };
  }

  /**
   * Decode token without verification
   */
  static decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports = TokenService;