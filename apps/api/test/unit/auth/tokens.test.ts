import { describe, expect, it } from 'vitest';
import {
  signAuthToken,
  signOAuthState,
  verifyAuthToken,
  verifyOAuthState,
} from '../../../src/auth/tokens.js';

const SECRET = 'unit-test-secret';

describe('auth tokens', () => {
  it('액세스 토큰과 리프레시 토큰을 구분한다', async () => {
    const access = await signAuthToken(
      SECRET,
      { userId: 7, tokenVersion: 2, kind: 'access' },
      60,
    );
    const refresh = await signAuthToken(
      SECRET,
      { userId: 7, tokenVersion: 2, kind: 'refresh' },
      60,
    );

    await expect(verifyAuthToken(SECRET, access, 'access')).resolves.toEqual({
      userId: 7,
      tokenVersion: 2,
      kind: 'access',
    });
    await expect(verifyAuthToken(SECRET, access, 'refresh')).resolves.toBeNull();
    await expect(verifyAuthToken(SECRET, refresh, 'refresh')).resolves.toEqual({
      userId: 7,
      tokenVersion: 2,
      kind: 'refresh',
    });
  });

  it('OAuth state에서 돌아갈 경로를 읽는다', async () => {
    const state = await signOAuthState(SECRET, '/places');
    await expect(verifyOAuthState(SECRET, state)).resolves.toBe('/places');
    await expect(verifyOAuthState(SECRET, 'broken')).resolves.toBeNull();
  });
});
