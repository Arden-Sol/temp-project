export const COMMENT_MAX_LENGTH = 500;

export function normalizeCommentBody(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const body = value.trim();
  if (body.length === 0) {
    return null;
  }

  if ([...body].length > COMMENT_MAX_LENGTH) {
    return null;
  }

  return body;
}
