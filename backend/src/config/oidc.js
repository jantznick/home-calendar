import * as client from 'openid-client';
import dns from 'dns';

// Configure DNS to use custom DNS server if specified
if (process.env.DNS_SERVER) {
  dns.setServers([process.env.DNS_SERVER]);
  console.log(`✓ Using custom DNS server: ${process.env.DNS_SERVER}`);
}

let oidcConfig = null;

/**
 * Initialize OpenID Connect configuration
 * This discovers the authorization server metadata and sets up the client
 */
export async function initializeOIDC() {
  if (oidcConfig) {
    return oidcConfig;
  }

  const issuerUrl = process.env.OIDC_ISSUER_URL;
  const clientId = process.env.OIDC_CLIENT_ID;
  const clientSecret = process.env.OIDC_CLIENT_SECRET;

  if (!issuerUrl || !clientId || !clientSecret) {
    throw new Error('Missing required OIDC environment variables: OIDC_ISSUER_URL, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET');
  }

  try {
    oidcConfig = await client.discovery(
      new URL(issuerUrl),
      clientId,
      clientSecret
    );
    return oidcConfig;
  } catch (error) {
    console.error('Failed to initialize OIDC:', error);
    throw error;
  }
}

/**
 * Get the current OIDC configuration
 */
export function getOIDCConfig() {
  if (!oidcConfig) {
    throw new Error('OIDC not initialized. Call initializeOIDC() first.');
  }
  return oidcConfig;
}

/**
 * Build authorization URL for login
 */
export async function buildAuthorizationUrl(state, codeVerifier) {
  const config = getOIDCConfig();
  const redirectUri = process.env.OIDC_REDIRECT_URI;
  const scope = process.env.OIDC_SCOPE || 'openid profile email';

  const codeChallenge = await client.calculatePKCECodeChallenge(codeVerifier);
  
  const parameters = {
    redirect_uri: redirectUri,
    scope: scope,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state: state,
  };

  return client.buildAuthorizationUrl(config, parameters);
}

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(currentUrl, codeVerifier, expectedState) {
  const config = getOIDCConfig();
  
  const tokens = await client.authorizationCodeGrant(
    config,
    new URL(currentUrl),
    {
      pkceCodeVerifier: codeVerifier,
      expectedState: expectedState,
    }
  );

  return tokens;
}

/**
 * Generate a random state for CSRF protection
 */
export function generateState() {
  return client.randomState();
}

/**
 * Generate PKCE code verifier
 */
export function generateCodeVerifier() {
  return client.randomPKCECodeVerifier();
}

