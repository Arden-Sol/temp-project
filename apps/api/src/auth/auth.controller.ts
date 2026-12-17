import {
  Controller,
  Get,
  Inject,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Get('google')
  async startGoogle(
    @Query('returnTo') returnTo: string | undefined,
    @Res() response: Response,
  ) {
    const url = await this.authService.startGoogleLogin(returnTo);
    return response.redirect(url);
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') error: string | undefined,
    @Res() response: Response,
  ) {
    const result = await this.authService.finishGoogleLogin(code, state, error);
    if (!result.ok) {
      return response.redirect(
        this.authService.loginFailureRedirect(result.returnTo),
      );
    }

    await this.authService.issueSession(response, result.user);
    return response.redirect(
      this.authService.loginSuccessRedirect(result.returnTo),
    );
  }

  @Get('me')
  async me(@Req() request: Request, @Res() response: Response) {
    const user = await this.authService.resolveUser(request, response);
    return response.status(200).json({ user });
  }

  @Post('logout')
  async logout(@Req() request: Request, @Res() response: Response) {
    await this.authService.logout(request, response);
    return response.status(200).json({ ok: true });
  }

  @Post('delete-account')
  async deleteAccount(@Req() request: Request, @Res() response: Response) {
    const result = await this.authService.deleteAccount(request, response);
    if (result === 'unauthorized') {
      return response.status(401).json({ ok: false });
    }
    if (result === 'failed') {
      return response.status(500).json({ ok: false });
    }
    return response.status(200).json({ ok: true });
  }
}
