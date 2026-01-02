import express from 'express';
import * as client from 'openid-client';
import { 
  buildAuthorizationUrl, 
  exchangeCodeForTokens,
  generateState,
  generateCodeVerifier,
  initializeOIDC,
  getOIDCConfig
} from '../config/oidc.js';
import { prisma } from '../db/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Store PKCE verifiers and states in memory (in production, use Redis or similar)
const authSessions = new Map();

/**
 * GET /api/auth/login
 * Initiates the OpenID Connect login flow
 */
router.get('/login', async (req, res) => {
  try {
    await initializeOIDC();
    
    const state = generateState();
    const codeVerifier = generateCodeVerifier();
    
    // Store verifier and state (in production, use session storage)
    authSessions.set(state, { codeVerifier, createdAt: Date.now() });
    
    // Clean up old sessions (older than 10 minutes)
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    for (const [key, value] of authSessions.entries()) {
      if (value.createdAt < tenMinutesAgo) {
        authSessions.delete(key);
      }
    }
    
    const authUrl = await buildAuthorizationUrl(state, codeVerifier);
    
    res.json({
      authUrl: authUrl.href,
      state,
    });
  } catch (error) {
    console.error('Login initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate login' });
  }
});

/**
 * GET /api/auth/callback
 * Handles the OIDC callback after user authenticates
 * This endpoint receives the authorization code and exchanges it for tokens
 */
router.get('/callback', async (req, res) => {
  try {
    const { code, state, error } = req.query;
    
    if (error) {
      return res.status(400).json({ error: `Authentication failed: ${error}` });
    }
    
    if (!code || !state) {
      return res.status(400).json({ error: 'Missing code or state parameter' });
    }
    
    // Retrieve stored session
    const session = authSessions.get(state);
    if (!session) {
      return res.status(400).json({ error: 'Invalid or expired state' });
    }
    
    // Clean up session
    authSessions.delete(state);
    
    // Exchange code for tokens
    const currentUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    const tokens = await exchangeCodeForTokens(
      currentUrl,
      session.codeVerifier,
      state
    );
    
    // Extract user info from ID token
    const config = await initializeOIDC();
    const claims = await client.verifyJWT(tokens.id_token, config.serverMetadata());
    
    // Find or create user
    const sub = claims.sub;
    let user = await prisma.user.findUnique({
      where: { sub },
    });
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          sub,
          email: claims.email || null,
          name: claims.name || claims.preferred_username || null,
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          email: claims.email || user.email,
          name: claims.name || claims.preferred_username || user.name,
        },
      });
    }
    
    // Set authentication cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000, // 1 hour (adjust based on session expiry)
    };
    
    res.cookie('authCookie', tokens.access_token, cookieOptions);
    
    // Redirect to frontend after successful authentication
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}?auth=success`);
  } catch (error) {
    console.error('Callback error:', error);
    res.status(500).json({ error: 'Authentication callback failed' });
  }
});

/**
 * GET /api/auth/me
 * Get current user information (requires authentication)
 */
router.get('/me', requireAuth, async (req, res) => {
  try {
    res.json({
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user information' });
  }
});

/**
 * POST /api/auth/logout
 * Logout user by clearing authentication cookie
 */
router.post('/logout', (req, res) => {
  res.clearCookie('authCookie', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
  res.json({ message: 'Logged out successfully' });
});

export default router;

