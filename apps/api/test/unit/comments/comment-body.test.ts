import { describe, expect, it } from 'vitest';
import { normalizeCommentBody } from '../../../src/comments/comment-body.js';

describe('normalizeCommentBody', () => {
  it('앞뒤 공백을 지우고 본문을 받는다', () => {
    expect(normalizeCommentBody('  hello  ')).toBe('hello');
  });

  it('빈 값과 공백만 있는 글은 거부한다', () => {
    expect(normalizeCommentBody('')).toBeNull();
    expect(normalizeCommentBody('   ')).toBeNull();
    expect(normalizeCommentBody(null)).toBeNull();
  });

  it('500자를 넘으면 거부한다', () => {
    expect(normalizeCommentBody('a'.repeat(500))).toHaveLength(500);
    expect(normalizeCommentBody('a'.repeat(501))).toBeNull();
  });
});
