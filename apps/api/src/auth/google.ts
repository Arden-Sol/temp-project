import { config } from '#config';

export type GoogleProfile = {
  readonly googleId: string;
  readonly email: string;
  readonly name: string;
  readonly photoUrl: string | null;
};

type GoogleTokenResponse = {
  readonly access_token?: string;
};

type GoogleUserInfo = {
  readonly sub?: string;
  readonly email?: string;
  readonly name?: string;
  readonly picture?: string;
};

export function googleCallbackUrl(): string {
  return `${config.FRONTEND_ORIGIN}/api/auth/google/callback`;
}

export function googleAuthorizeUrl(state: string): string {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', config.GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', googleCallbackUrl());
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  return url.toString();
}

export async function fetchGoogleProfile(
  code: string,
): Promise<GoogleProfile | null> {
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.GOOGLE_CLIENT_ID,
      client_secret: config.GOOGLE_CLIENT_SECRET,
      redirect_uri: googleCallbackUrl(),
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenResponse.ok) {
    return null;
  }

  const tokens = (await tokenResponse.json()) as GoogleTokenResponse;
  if (!tokens.access_token) {
    return null;
  }

  const profileResponse = await fetch(
    'https://www.googleapis.com/oauth2/v3/userinfo',
    {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    },
  );

  if (!profileResponse.ok) {
    return null;
  }

  const profile = (await profileResponse.json()) as GoogleUserInfo;
  if (!profile.sub || !profile.email) {
    return null;
  }

  return {
    googleId: profile.sub,
    email: profile.email,
    name: profile.name?.trim() || profile.email,
    photoUrl: profile.picture ?? null,
  };
}
