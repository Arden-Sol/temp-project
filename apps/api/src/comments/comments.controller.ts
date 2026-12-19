import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service.js';
import { CommentsService } from './comments.service.js';

@Controller()
export class CommentsController {
  constructor(
    @Inject(CommentsService) private readonly commentsService: CommentsService,
    @Inject(AuthService) private readonly authService: AuthService,
  ) {}

  @Get('contents/:contentId/comments')
  async list(
    @Param('contentId') contentId: string,
    @Query('cursor') cursor: string | undefined,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const viewer = await this.authService.resolveUser(request, response);
    const result = await this.commentsService.list(
      contentId,
      cursor,
      viewer?.id ?? null,
    );
    return response.status(200).json(result);
  }

  @Post('comments/:id/like')
  async toggleLike(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const user = await this.requireUser(request, response);
    const result = await this.commentsService.toggleLike(id, user);
    return response.status(200).json(result);
  }

  @Post('contents/:contentId/comments')
  async create(
    @Param('contentId') contentId: string,
    @Body() body: { body?: unknown },
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const user = await this.requireUser(request, response);
    const comment = await this.commentsService.create(
      contentId,
      user,
      body?.body,
    );
    return response.status(201).json({ comment });
  }

  @Patch('comments/:id')
  async update(
    @Param('id') id: string,
    @Body() body: { body?: unknown },
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const user = await this.requireUser(request, response);
    const comment = await this.commentsService.update(id, user, body?.body);
    return response.status(200).json({ comment });
  }

  @Delete('comments/:id')
  async remove(
    @Param('id') id: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const user = await this.requireUser(request, response);
    await this.commentsService.remove(id, user);
    return response.status(200).json({ ok: true });
  }

  private async requireUser(request: Request, response: Response) {
    const user = await this.authService.resolveUser(request, response);
    if (!user) {
      throw new UnauthorizedException('로그인이 필요합니다.');
    }
    return user;
  }
}
