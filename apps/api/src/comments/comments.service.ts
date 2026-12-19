import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and } from '@prisma/orm-postgres/orm-client';
import { db } from '#prisma/db.js';
import type { AuthUser } from '../auth/auth.service.js';
import { normalizeCommentBody } from './comment-body.js';
import {
  decodeCommentCursor,
  encodeCommentCursor,
} from './comment-cursor.js';

export const COMMENT_PAGE_SIZE = 10;

export type CommentAuthor = {
  readonly id: number;
  readonly name: string;
  readonly photoUrl: string | null;
};

export type CommentItem = {
  readonly id: string;
  readonly body: string;
  readonly createdAt: string;
  readonly editedAt: string | null;
  readonly author: CommentAuthor;
  readonly likeCount: number;
  readonly likedByMe: boolean;
};

export type CommentLikeResult = {
  readonly likeCount: number;
  readonly likedByMe: boolean;
};

type LikeSummary = {
  readonly count: number;
  readonly likedByMe: boolean;
};

const NO_LIKES: LikeSummary = { count: 0, likedByMe: false };

export type CommentListResult = {
  readonly items: CommentItem[];
  readonly nextCursor: string | null;
};

type CommentRow = {
  readonly id: string;
  readonly contentId: string;
  readonly userId: number;
  readonly body: string;
  readonly createdAt: Date;
  readonly editedAt: Date | null;
  readonly user: {
    readonly id: number;
    readonly name: string;
    readonly photoUrl: string | null;
  };
};

@Injectable()
export class CommentsService {
  async list(
    contentId: string,
    cursorValue: string | undefined,
    viewerId: number | null = null,
  ): Promise<CommentListResult> {
    await this.requireContent(contentId);

    const cursor = cursorValue ? decodeCommentCursor(cursorValue) : null;
    if (cursorValue && !cursor) {
      throw new BadRequestException('잘못된 커서입니다.');
    }

    let query = db.orm.public.Comment.where((comment) =>
      comment.contentId.eq(contentId),
    )
      .include('user', (user) => user.select('id', 'name', 'photoUrl'))
      .orderBy([
        (comment) => comment.createdAt.desc(),
        (comment) => comment.id.desc(),
      ]);

    if (cursor) {
      query = query.cursor({ createdAt: cursor.createdAt, id: cursor.id });
    }

    const rows = (await query.limit(COMMENT_PAGE_SIZE + 1).all()) as CommentRow[];
    const hasMore = rows.length > COMMENT_PAGE_SIZE;
    const page = hasMore ? rows.slice(0, COMMENT_PAGE_SIZE) : rows;
    const last = page.at(-1);
    const likes = await this.likeSummaries(
      page.map((row) => row.id),
      viewerId,
    );

    return {
      items: page.map((row) => this.toItem(row, likes.get(row.id))),
      nextCursor:
        hasMore && last
          ? encodeCommentCursor({ createdAt: last.createdAt, id: last.id })
          : null,
    };
  }

  async create(
    contentId: string,
    user: AuthUser,
    bodyValue: unknown,
  ): Promise<CommentItem> {
    const content = await this.requireContent(contentId);
    this.assertWritable(content.isPrivate);

    const body = normalizeCommentBody(bodyValue);
    if (!body) {
      throw new BadRequestException('댓글은 1자 이상 500자 이하여야 합니다.');
    }

    const created = await db.orm.public.Comment.create({
      contentId,
      userId: user.id,
      body,
    });

    return this.toItem({
      ...created,
      user: {
        id: user.id,
        name: user.name,
        photoUrl: user.photoUrl,
      },
    });
  }

  async update(
    commentId: string,
    user: AuthUser,
    bodyValue: unknown,
  ): Promise<CommentItem> {
    const comment = await this.requireComment(commentId);
    const content = await this.requireContent(comment.contentId);
    this.assertWritable(content.isPrivate);

    if (comment.userId !== user.id) {
      throw new ForbiddenException('다른 회원의 댓글은 수정할 수 없습니다.');
    }

    const body = normalizeCommentBody(bodyValue);
    if (!body) {
      throw new BadRequestException('댓글은 1자 이상 500자 이하여야 합니다.');
    }

    if (body === comment.body) {
      return this.loadItem(comment.id, user.id);
    }

    await db.orm.public.Comment.where((row) => row.id.eq(comment.id)).update({
      body,
      editedAt: new Date(),
    });

    return this.loadItem(comment.id, user.id);
  }

  /** 좋아요를 누르거나, 이미 눌렀으면 취소한다. 자기 댓글과 비공개 콘텐츠는 막는다. */
  async toggleLike(
    commentId: string,
    user: AuthUser,
  ): Promise<CommentLikeResult> {
    const comment = await this.requireComment(commentId);
    const content = await this.requireContent(comment.contentId);
    if (content.isPrivate) {
      throw new ForbiddenException(
        '비공개 콘텐츠의 댓글에는 좋아요를 누를 수 없습니다.',
      );
    }
    if (comment.userId === user.id) {
      throw new ForbiddenException('자기 댓글에는 좋아요를 누를 수 없습니다.');
    }

    const existing = await db.orm.public.CommentLike.where((like) =>
      and(like.commentId.eq(comment.id), like.userId.eq(user.id)),
    ).first();

    if (existing) {
      await db.orm.public.CommentLike.where((like) =>
        and(like.commentId.eq(comment.id), like.userId.eq(user.id)),
      ).delete();
    } else {
      await db.orm.public.CommentLike.create({
        commentId: comment.id,
        userId: user.id,
      });
    }

    const summary =
      (await this.likeSummaries([comment.id], user.id)).get(comment.id) ??
      NO_LIKES;
    return { likeCount: summary.count, likedByMe: summary.likedByMe };
  }

  async remove(commentId: string, user: AuthUser): Promise<void> {
    const comment = await this.requireComment(commentId);
    const content = await this.requireContent(comment.contentId);
    this.assertWritable(content.isPrivate);

    const isOwner = comment.userId === user.id;
    const isAdmin = user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('이 댓글을 삭제할 수 없습니다.');
    }

    await db.orm.public.Comment.where((row) => row.id.eq(comment.id)).delete();
  }

  private async requireContent(contentId: string) {
    const content = await db.orm.public.Content.where((row) =>
      row.id.eq(contentId),
    ).first();
    if (!content) {
      throw new NotFoundException('콘텐츠를 찾을 수 없습니다.');
    }
    return content;
  }

  private async requireComment(commentId: string) {
    const comment = await db.orm.public.Comment.where((row) =>
      row.id.eq(commentId),
    ).first();
    if (!comment) {
      throw new NotFoundException('댓글을 찾을 수 없습니다.');
    }
    return comment;
  }

  private assertWritable(isPrivate: boolean): void {
    if (isPrivate) {
      throw new ForbiddenException('비공개 콘텐츠에는 댓글을 쓸 수 없습니다.');
    }
  }

  private async likeSummaries(
    commentIds: readonly string[],
    viewerId: number | null,
  ): Promise<Map<string, LikeSummary>> {
    const summaries = new Map<string, LikeSummary>();
    if (commentIds.length === 0) {
      return summaries;
    }

    const likes = await db.orm.public.CommentLike.where((like) =>
      like.commentId.in([...commentIds]),
    ).all();

    for (const like of likes) {
      const current = summaries.get(like.commentId) ?? NO_LIKES;
      summaries.set(like.commentId, {
        count: current.count + 1,
        likedByMe: current.likedByMe || like.userId === viewerId,
      });
    }
    return summaries;
  }

  private async loadItem(
    commentId: string,
    viewerId: number,
  ): Promise<CommentItem> {
    const row = (await db.orm.public.Comment.where((comment) =>
      comment.id.eq(commentId),
    )
      .include('user', (user) => user.select('id', 'name', 'photoUrl'))
      .first()) as CommentRow | null;

    if (!row) {
      throw new NotFoundException('댓글을 찾을 수 없습니다.');
    }

    const likes = await this.likeSummaries([row.id], viewerId);
    return this.toItem(row, likes.get(row.id));
  }

  private toItem(row: CommentRow, likes: LikeSummary = NO_LIKES): CommentItem {
    return {
      id: row.id,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      editedAt: row.editedAt ? row.editedAt.toISOString() : null,
      author: {
        id: row.user.id,
        name: row.user.name,
        photoUrl: row.user.photoUrl,
      },
      likeCount: likes.count,
      likedByMe: likes.likedByMe,
    };
  }
}
