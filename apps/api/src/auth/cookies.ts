import type { CookieOptions, Response } from 'express';
import { isProduction } from '#config';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
} from './tokens.js';

export const ACCESS_COOKIE = 'nori_access';
export const REFRESH_COOKIE = 'nori_refresh';

function cookieOptions(maxAgeSeconds: number): CookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds * 1000,
  };
}

export function readCookie(
  cookieHeader: string | undefined,
  name: string,
): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }

  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    const separator = trimmed.indexOf('=');
    if (separator <= 0) {
      continue;
    }
    if (trimmed.slice(0, separator) === name) {
      return decodeURIComponent(trimmed.slice(separator + 1));
    }
  }

  return undefined;
}

export function setAuthCookies(
  response: Response,
  accessToken: string,
  refreshToken: string,
): void {
  response.cookie(
    ACCESS_COOKIE,
    accessToken,
    cookieOptions(ACCESS_TOKEN_TTL_SECONDS),
  );
  response.cookie(
    REFRESH_COOKIE,
    refreshToken,
    cookieOptions(REFRESH_TOKEN_TTL_SECONDS),
  );
}

export function clearAuthCookies(response: Response): void {
  const options: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  };
  response.clearCookie(ACCESS_COOKIE, options);
  response.clearCookie(REFRESH_COOKIE, options);
}
