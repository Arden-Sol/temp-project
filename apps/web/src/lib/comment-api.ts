export const COMMENT_MAX_LENGTH = 500;

export type CommentAuthor = {
  id: number;
  name: string;
  photoUrl: string | null;
};

export type CommentItem = {
  id: string;
  body: string;
  createdAt: string;
  editedAt: string | null;
  author: CommentAuthor;
  likeCount: number;
  likedByMe: boolean;
};

export type CommentLikeResult = {
  likeCount: number;
  likedByMe: boolean;
};

export type CommentListResult = {
  items: CommentItem[];
  nextCursor: string | null;
};

export function commentLength(body: string): number {
  return [...body].length;
}

export async function fetchComments(
  contentId: string,
  cursor?: string | null,
): Promise<CommentListResult> {
  const params = new URLSearchParams();
  if (cursor) {
    params.set('cursor', cursor);
  }
  const query = params.toString();
  const response = await fetch(
    `/api/contents/${encodeURIComponent(contentId)}/comments${
      query ? `?${query}` : ''
    }`,
    { cache: 'no-store', credentials: 'include' },
  );
  if (!response.ok) {
    throw new Error('comment-list-failed');
  }
  return (await response.json()) as CommentListResult;
}

export async function createComment(
  contentId: string,
  body: string,
): Promise<CommentItem> {
  const response = await fetch(
    `/api/contents/${encodeURIComponent(contentId)}/comments`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    },
  );
  if (!response.ok) {
    throw new Error(`comment-create-${response.status}`);
  }
  const data = (await response.json()) as { comment: CommentItem };
  return data.comment;
}

export async function updateComment(
  commentId: string,
  body: string,
): Promise<CommentItem> {
  const response = await fetch(`/api/comments/${encodeURIComponent(commentId)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
  if (!response.ok) {
    throw new Error(`comment-update-${response.status}`);
  }
  const data = (await response.json()) as { comment: CommentItem };
  return data.comment;
}

export async function toggleCommentLike(
  commentId: string,
): Promise<CommentLikeResult> {
  const response = await fetch(
    `/api/comments/${encodeURIComponent(commentId)}/like`,
    {
      method: 'POST',
      credentials: 'include',
    },
  );
  if (!response.ok) {
    throw new Error(`comment-like-${response.status}`);
  }
  return (await response.json()) as CommentLikeResult;
}

export async function deleteComment(commentId: string): Promise<void> {
  const response = await fetch(`/api/comments/${encodeURIComponent(commentId)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`comment-delete-${response.status}`);
  }
}
