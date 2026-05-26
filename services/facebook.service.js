const axios = require('axios');
const config = require('../config');

class FacebookService {
  constructor() {
    this.graphApiUrl = 'https://graph.facebook.com';
    this.apiVersion = config.FACEBOOK.GRAPH_API_VERSION;
  }

  /**
   * Generate Facebook OAuth URL
   */
  getAuthUrl() {
    const params = new URLSearchParams({
      client_id: config.FACEBOOK.APP_ID,
      redirect_uri: config.FACEBOOK.REDIRECT_URI,
      scope: config.FACEBOOK.SCOPES.join(','),
      response_type: 'code',
      auth_type: 'rerequest',
    });
    
    return `https://www.facebook.com/${this.apiVersion}/dialog/oauth?${params.toString()}`;
  }

  /**
   * Exchange code for access token and get user info
   */
  async getFacebookUser(code) {
    try {
      // Exchange code for access token
      const tokenResponse = await axios.get(`${this.graphApiUrl}/${this.apiVersion}/oauth/access_token`, {
        params: {
          client_id: config.FACEBOOK.APP_ID,
          client_secret: config.FACEBOOK.APP_SECRET,
          redirect_uri: config.FACEBOOK.REDIRECT_URI,
          code,
        },
      });
      
      const { access_token } = tokenResponse.data;
      
      // Get user info with access token
      const userResponse = await axios.get(`${this.graphApiUrl}/${this.apiVersion}/me`, {
        params: {
          fields: 'id,name,email,picture.type(large)',
          access_token,
        },
      });
      
      const { id, name, email, picture } = userResponse.data;
      
      return {
        provider: 'facebook',
        providerId: id,
        email: email || `${id}@facebook.com`, // Fallback if email not provided
        name: name,
        avatar: picture?.data?.url || null,
        isEmailVerified: !!email, // Facebook emails are verified
      };
    } catch (error) {
      throw new Error(`Facebook authentication failed: ${error.message}`);
    }
  }

  /**
   * Validate Facebook access token (for frontend tokens)
   */
  async validateAccessToken(accessToken) {
    try {
      const response = await axios.get(`${this.graphApiUrl}/${this.apiVersion}/debug_token`, {
        params: {
          input_token: accessToken,
          access_token: `${config.FACEBOOK.APP_ID}|${config.FACEBOOK.APP_SECRET}`,
        },
      });
      
      const { is_valid, user_id } = response.data.data;
      
      if (!is_valid) {
        return { valid: false, error: 'Invalid token' };
      }
      
      // Get user data
      const userResponse = await axios.get(`${this.graphApiUrl}/${this.apiVersion}/${user_id}`, {
        params: {
          fields: 'id,name,email,picture.type(large)',
          access_token: accessToken,
        },
      });
      
      const { id, name, email, picture } = userResponse.data;
      
      return {
        valid: true,
        user: {
          provider: 'facebook',
          providerId: id,
          email: email || `${id}@facebook.com`,
          name: name,
          avatar: picture?.data?.url || null,
          isEmailVerified: !!email,
        },
      };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
}

module.exports = new FacebookService();