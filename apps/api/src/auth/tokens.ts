import { SignJWT, jwtVerify } from 'jose';

export const ACCESS_TOKEN_TTL_SECONDS = 60 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30;
export const OAUTH_STATE_TTL_SECONDS = 60 * 10;

export type TokenKind = 'access' | 'refresh' | 'oauth-state';

export type AuthTokenPayload = {
  readonly userId: number;
  readonly tokenVersion: number;
  readonly kind: 'access' | 'refresh';
};

export type OAuthStatePayload = {
  readonly returnTo: string;
  readonly kind: 'oauth-state';
};

function secretKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(
  secret: string,
  payload: AuthTokenPayload,
  expiresInSeconds: number,
): Promise<string> {
  return new SignJWT({
    ver: payload.tokenVersion,
    kind: payload.kind,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(payload.userId))
    .setIssuedAt()
    .setExpirationTime(`${expiresInSeconds}s`)
    .sign(secretKey(secret));
}

export async function signOAuthState(
  secret: string,
  returnTo: string,
): Promise<string> {
  return new SignJWT({
    kind: 'oauth-state',
    returnTo,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${OAUTH_STATE_TTL_SECONDS}s`)
    .sign(secretKey(secret));
}

export async function verifyAuthToken(
  secret: string,
  token: string,
  kind: 'access' | 'refresh',
): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret));
    if (payload.kind !== kind || typeof payload.sub !== 'string') {
      return null;
    }
    const userId = Number(payload.sub);
    const tokenVersion = payload.ver;
    if (!Number.isInteger(userId) || typeof tokenVersion !== 'number') {
      return null;
    }
    return { userId, tokenVersion, kind };
  } catch {
    return null;
  }
}

export async function verifyOAuthState(
  secret: string,
  token: string,
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret));
    if (payload.kind !== 'oauth-state' || typeof payload.returnTo !== 'string') {
      return null;
    }
    return payload.returnTo;
  } catch {
    return null;
  }
}
