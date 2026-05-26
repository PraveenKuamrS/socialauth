const { OAuth2Client } = require('google-auth-library');
const config = require('../config');

class GoogleService {
  constructor() {
    this.client = new OAuth2Client(
      config.GOOGLE.CLIENT_ID,
      config.GOOGLE.CLIENT_SECRET,
      config.GOOGLE.REDIRECT_URI
    );
  }

  /**
   * Generate Google OAuth URL
   */
  getAuthUrl() {
    return this.client.generateAuthUrl({
      access_type: 'offline',
      scope: config.GOOGLE.SCOPES,
      prompt: 'consent',
    });
  }

  /**
   * Exchange code for tokens and get user info
   */
  async getGoogleUser(code) {
    try {
      // Exchange code for tokens
      const { tokens } = await this.client.getToken(code);
      
      // Verify and decode ID token
      const ticket = await this.client.verifyIdToken({
        idToken: tokens.id_token,
        audience: config.GOOGLE.CLIENT_ID,
      });
      
      const payload = ticket.getPayload();
      
      // Return standardized user data
      return {
        provider: 'google',
        providerId: payload.sub,
        email: payload.email,
        name: payload.name,
        avatar: payload.picture,
        isEmailVerified: payload.email_verified,
      };
    } catch (error) {
      throw new Error(`Google authentication failed: ${error.message}`);
    }
  }

  /**
   * Validate Google ID token (for mobile/frontend direct tokens)
   */
  async validateIdToken(idToken) {
    try {
      const ticket = await this.client.verifyIdToken({
        idToken,
        audience: config.GOOGLE.CLIENT_ID,
      });
      
      const payload = ticket.getPayload();
      return {
        valid: true,
        user: {
          provider: 'google',
          providerId: payload.sub,
          email: payload.email,
          name: payload.name,
          avatar: payload.picture,
          isEmailVerified: payload.email_verified,
        },
      };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
}

module.exports = new GoogleService();