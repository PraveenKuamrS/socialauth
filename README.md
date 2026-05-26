# SocialAuth - OAuth Authentication Module

A complete Node.js OAuth authentication system supporting Google and Facebook login with JWT token management.

## Features

- ✅ Google OAuth 2.0 Integration
- ✅ Facebook OAuth 2.0 Integration
- ✅ JWT Access & Refresh Tokens
- ✅ User Session Management
- ✅ Secure Token Storage
- ✅ Rate Limiting
- ✅ Comprehensive Error Handling
- ✅ Winston Logger
- ✅ Mongoose Database
- ✅ CORS Support

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- Google OAuth Credentials
- Facebook App Credentials

## Installation

1. **Clone the repository**
```bash
cd SocialAuth
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
Create a `.env` file in the root directory with the following variables:

```env
# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_ACCESS_TOKEN_SECRET=your-super-secret-access-token-key-min-32-chars
JWT_REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key-min-32-chars

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/v1/auth/google/callback

# Facebook OAuth
FACEBOOK_APP_ID=123456789012345
FACEBOOK_APP_SECRET=your_facebook_app_secret
FACEBOOK_REDIRECT_URI=http://localhost:5000/api/v1/auth/facebook/callback

# Database
DATABASE_URL=mongodb://localhost:27017/socialauth

# Redis (optional)
REDIS_URL=redis://localhost:6379

# CORS
CORS_ORIGIN=http://localhost:3000,https://yourdomain.com

# Logging
LOG_LEVEL=info
```

## Getting OAuth Credentials

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web Application)
5. Set redirect URI to `http://localhost:5000/api/v1/auth/google/callback`

### Facebook OAuth
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add Facebook Login product
4. Configure OAuth Redirect URIs: `http://localhost:5000/api/v1/auth/facebook/callback`
5. Get App ID and App Secret

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication Routes

#### Get Google Login URL
```
GET /api/v1/auth/google/url
```

#### Google OAuth Callback
```
GET /api/v1/auth/google/callback?code=AUTHORIZATION_CODE
```

#### Get Facebook Login URL
```
GET /api/v1/auth/facebook/url
```

#### Facebook OAuth Callback
```
GET /api/v1/auth/facebook/callback?code=AUTHORIZATION_CODE
```

#### Refresh Access Token
```
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

#### Logout
```
POST /api/v1/auth/logout
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"  // optional
}
```

#### Get Current User
```
GET /api/v1/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### Mobile Token Authentication
```
POST /api/v1/auth/mobile
Content-Type: application/json

{
  "provider": "google|facebook",
  "token": "id_token_or_access_token"
}
```

## Project Structure

```
SocialAuth/
├── config/
│   └── index.js           # Configuration
├── controllers/
│   └── auth.controller.js # Authentication logic
├── routes/
│   └── auth.routes.js     # API routes
├── services/
│   ├── google.service.js   # Google OAuth service
│   ├── facebook.service.js # Facebook OAuth service
│   └── token.service.js    # JWT token service
├── models/
│   └── user.model.js      # User schema
├── middlewares/
│   └── auth.middleware.js # Authentication middleware
├── utils/
│   ├── errorHandler.js    # Error handling
│   ├── logger.js          # Winston logger
│   └── validators.js      # Input validation
├── app.js                 # Main app file
├── index.html            # Frontend login page
├── package.json          # Dependencies
├── .env                  # Environment variables
└── .gitignore           # Git ignore rules
```

## Frontend Usage

1. Open `http://localhost:5000` in your browser
2. Click "Sign in with Google" or "Sign in with Facebook"
3. Complete the OAuth flow
4. After successful login, you'll see a welcome screen with user information

## Response Format

### Successful Login Response
```json
{
  "success": true,
  "message": "Successfully authenticated with Google",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "abcd1234...",
    "expiresIn": 900,
    "tokenType": "Bearer",
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://...",
      "provider": "google"
    }
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message here"
}
```

## Security Features

- 🔐 CORS protection
- 🛡️ Helmet.js security headers
- ⏱️ Rate limiting
- 🔑 JWT token validation
- 🔀 HTTPS/SSL recommended for production
- 🗝️ Secure refresh token storage
- 📝 Request logging

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **jsonwebtoken**: JWT token generation
- **google-auth-library**: Google OAuth
- **axios**: HTTP client
- **dotenv**: Environment variables
- **cors**: CORS middleware
- **helmet**: Security headers
- **winston**: Logging
- **joi**: Validation
- **express-rate-limit**: Rate limiting

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| NODE_ENV | Environment | development |
| JWT_ACCESS_TOKEN_SECRET | JWT secret | min-32-chars |
| JWT_REFRESH_TOKEN_SECRET | Refresh secret | min-32-chars |
| GOOGLE_CLIENT_ID | Google OAuth ID | xxx.apps.googleusercontent.com |
| GOOGLE_CLIENT_SECRET | Google OAuth secret | GOCSPX-xxx |
| FACEBOOK_APP_ID | Facebook App ID | 123456789 |
| FACEBOOK_APP_SECRET | Facebook App secret | xxx |
| DATABASE_URL | MongoDB URL | mongodb://localhost:27017/db |
| CORS_ORIGIN | Allowed origins | http://localhost:3000 |

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check DATABASE_URL in .env

### OAuth Credentials Not Working
- Verify credentials in Google Cloud Console / Facebook Developers
- Ensure redirect URIs match exactly

### CORS Error
- Add your frontend URL to CORS_ORIGIN in .env
- Separate multiple URLs with commas

### Token Expired
- Use the `/api/v1/auth/refresh` endpoint to get a new access token

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please create an issue in the repository.
