import { Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { config } from '#config';
import { db } from '#prisma/db.js';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  readCookie,
  setAuthCookies,
} from './cookies.js';
import { fetchGoogleProfile, googleAuthorizeUrl } from './google.js';
import { safeReturnPath, withLoginError } from './return-path.js';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
  signAuthToken,
  signOAuthState,
  verifyAuthToken,
  verifyOAuthState,
} from './tokens.js';

export type AuthUser = {
  readonly id: number;
  readonly name: string;
  readonly photoUrl: string | null;
  readonly role: 'Member' | 'Admin';
};

type UserRow = {
  readonly id: number;
  readonly name: string;
  readonly photoUrl: string | null;
  readonly role: string;
  readonly tokenVersion: number;
};

@Injectable()
export class AuthService {
  async startGoogleLogin(returnTo: string | undefined): Promise<string> {
    const path = safeReturnPath(returnTo, config.FRONTEND_ORIGIN);
    const state = await signOAuthState(config.JWT_SECRET, path);
    return googleAuthorizeUrl(state);
  }

  async finishGoogleLogin(
    code: string | undefined,
    state: string | undefined,
    googleError: string | undefined,
  ): Promise<
    | { readonly ok: true; readonly returnTo: string; readonly user: UserRow }
    | { readonly ok: false; readonly returnTo: string }
  > {
    const returnTo = state
      ? safeReturnPath(
          (await verifyOAuthState(config.JWT_SECRET, state)) ?? '/',
          config.FRONTEND_ORIGIN,
        )
      : '/';

    if (googleError || !code || !state) {
      return { ok: false, returnTo };
    }

    const profile = await fetchGoogleProfile(code);
    if (!profile) {
      return { ok: false, returnTo };
    }

    const existing = await db.orm.public.User.where((user) =>
      user.googleId.eq(profile.googleId),
    ).first();

    if (existing) {
      await db.orm.public.User.where((user) => user.id.eq(existing.id)).update({
        email: profile.email,
        name: profile.name,
        photoUrl: profile.photoUrl,
      });
      const updated = await db.orm.public.User.where((user) =>
        user.id.eq(existing.id),
      ).first();
      if (!updated) {
        return { ok: false, returnTo };
      }
      return { ok: true, returnTo, user: updated };
    }

    const created = await db.orm.public.User.create({
      googleId: profile.googleId,
      email: profile.email,
      name: profile.name,
      photoUrl: profile.photoUrl,
    });

    return { ok: true, returnTo, user: created };
  }

  async issueSession(response: Response, user: UserRow): Promise<void> {
    const accessToken = await signAuthToken(
      config.JWT_SECRET,
      {
        userId: user.id,
        tokenVersion: user.tokenVersion,
        kind: 'access',
      },
      ACCESS_TOKEN_TTL_SECONDS,
    );
    const refreshToken = await signAuthToken(
      config.JWT_SECRET,
      {
        userId: user.id,
        tokenVersion: user.tokenVersion,
        kind: 'refresh',
      },
      REFRESH_TOKEN_TTL_SECONDS,
    );
    setAuthCookies(response, accessToken, refreshToken);
  }

  async resolveUser(
    request: Request,
    response: Response,
  ): Promise<AuthUser | null> {
    const accessToken = readCookie(request.headers.cookie, ACCESS_COOKIE);
    const refreshToken = readCookie(request.headers.cookie, REFRESH_COOKIE);

    const access = accessToken
      ? await verifyAuthToken(config.JWT_SECRET, accessToken, 'access')
      : null;
    const refresh = refreshToken
      ? await verifyAuthToken(config.JWT_SECRET, refreshToken, 'refresh')
      : null;

    const token = access ?? refresh;
    if (!token) {
      return null;
    }

    const user = await db.orm.public.User.where((row) =>
      row.id.eq(token.userId),
    ).first();
    if (!user || user.tokenVersion !== token.tokenVersion) {
      clearAuthCookies(response);
      return null;
    }

    await this.issueSession(response, user);
    return {
      id: user.id,
      name: user.name,
      photoUrl: user.photoUrl,
      role: user.role === 'Admin' ? 'Admin' : 'Member',
    };
  }

  async logout(request: Request, response: Response): Promise<void> {
    const user = await this.readUserWithoutRefresh(request);
    if (user) {
      await db.orm.public.User.where((row) => row.id.eq(user.id)).update({
        tokenVersion: user.tokenVersion + 1,
      });
    }
    clearAuthCookies(response);
  }

  async deleteAccount(
    request: Request,
    response: Response,
  ): Promise<'deleted' | 'unauthorized' | 'failed'> {
    const user = await this.readUserWithoutRefresh(request);
    if (!user) {
      clearAuthCookies(response);
      return 'unauthorized';
    }

    try {
      await db.transaction(async (tx) => {
        await tx.orm.public.Comment.where((comment) =>
          comment.userId.eq(user.id),
        ).deleteAll();
        await tx.orm.public.User.where((row) => row.id.eq(user.id)).delete();
      });
      clearAuthCookies(response);
      return 'deleted';
    } catch {
      return 'failed';
    }
  }

  loginFailureRedirect(returnTo: string): string {
    return `${config.FRONTEND_ORIGIN}${withLoginError(returnTo)}`;
  }

  loginSuccessRedirect(returnTo: string): string {
    return `${config.FRONTEND_ORIGIN}${returnTo}`;
  }

  private async readUserWithoutRefresh(
    request: Request,
  ): Promise<UserRow | null> {
    const accessToken = readCookie(request.headers.cookie, ACCESS_COOKIE);
    const refreshToken = readCookie(request.headers.cookie, REFRESH_COOKIE);
    const access = accessToken
      ? await verifyAuthToken(config.JWT_SECRET, accessToken, 'access')
      : null;
    const refresh = refreshToken
      ? await verifyAuthToken(config.JWT_SECRET, refreshToken, 'refresh')
      : null;
    const token = access ?? refresh;
    if (!token) {
      return null;
    }

    const user = await db.orm.public.User.where((row) =>
      row.id.eq(token.userId),
    ).first();
    if (!user || user.tokenVersion !== token.tokenVersion) {
      return null;
    }
    return user;
  }
}
