import { describe, expect, it } from 'vitest';
import {
  decodeCommentCursor,
  encodeCommentCursor,
} from '../../../src/comments/comment-cursor.js';

describe('comment cursor', () => {
  it('커서를 왕복한다', () => {
    const createdAt = new Date('2026-12-17T12:00:00.000Z');
    const encoded = encodeCommentCursor({ createdAt, id: 'comment-1' });
    expect(decodeCommentCursor(encoded)).toEqual({
      createdAt,
      id: 'comment-1',
    });
  });

  it('잘못된 커서는 거부한다', () => {
    expect(decodeCommentCursor('not-a-cursor')).toBeNull();
  });
});
