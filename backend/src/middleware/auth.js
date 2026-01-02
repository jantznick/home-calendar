import { getOIDCConfig } from '../config/oidc.js';
import * as client from 'openid-client';
import { prisma } from '../db/prisma.js';

/**
 * Middleware to verify authentication cookie
 * Reads the authentication cookie and validates the session
 */
export async function requireAuth(req, res, next) {
  try {
    // Get authentication cookie
    const authCookie = req.cookies.authCookie;
    
    if (!authCookie) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const config = getOIDCConfig();

    // Verify and decode the JWT from the cookie
    const claims = await client.verifyJWT(authCookie, config.serverMetadata());

    // Extract user identifier (sub claim)
    const sub = claims.sub;
    if (!sub) {
      return res.status(401).json({ error: 'Invalid cookie: missing subject' });
    }

    // Find or create user in database
    let user = await prisma.user.findUnique({
      where: { sub },
    });

    if (!user) {
      // Create user on first login
      user = await prisma.user.create({
        data: {
          sub,
          email: claims.email || null,
          name: claims.name || claims.preferred_username || null,
        },
      });
    } else {
      // Update user info if it changed
      await prisma.user.update({
        where: { id: user.id },
        data: {
          email: claims.email || user.email,
          name: claims.name || claims.preferred_username || user.name,
        },
      });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ error: 'Invalid or expired authentication' });
  }
}

