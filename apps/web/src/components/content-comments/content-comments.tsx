'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AUTH_CHANGED_EVENT,
  LOGIN_REQUIRED_MESSAGE,
  fetchCurrentUser,
  startGoogleLogin,
  type AuthUser,
} from '../../lib/auth-api';
import {
  COMMENT_MAX_LENGTH,
  commentLength,
  createComment,
  deleteComment,
  fetchComments,
  toggleCommentLike,
  updateComment,
  type CommentItem,
} from '../../lib/comment-api';
import { formatCommentTime } from '../../lib/format-date';
import { StatusMessage } from '../status-message';
import * as styles from './content-comments.css';

const COPY = {
  title: 'Comments',
  write: 'Write a comment',
  placeholder: 'Write a comment',
  post: 'Post',
  edit: 'Edit',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  loadMore: 'Load more',
  loadingMore: 'Loading…',
  loading: 'Loading comments…',
  empty: 'No comments yet.',
  loadFailed: "Couldn't load comments. Please try again.",
  postFailed: 'Could not post your comment. Please try again.',
  saveFailed: 'Could not save your comment. Please try again.',
  deleteFailed: 'Could not delete this comment. Please try again.',
  likeFailed: 'Could not update the like. Please try again.',
  emptyBody: 'Please write a comment.',
  tooLong: 'Comments can be up to 500 characters.',
} as const;

type ContentCommentsProps = {
  contentId: string;
  isPrivate: boolean;
};

type ListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: CommentItem[]; nextCursor: string | null };

function currentReturnTo(): string {
  const params = new URLSearchParams(window.location.search);
  params.delete('loginError');
  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ''}`;
}

function bodyError(value: string): string | null {
  const body = value.trim();
  if (body.length === 0) {
    return COPY.emptyBody;
  }
  if (commentLength(body) > COMMENT_MAX_LENGTH) {
    return COPY.tooLong;
  }
  return null;
}

export function ContentComments({
  contentId,
  isPrivate,
}: ContentCommentsProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [list, setList] = useState<ListState>({ status: 'loading' });
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [likingId, setLikingId] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);

  const loadPage = useCallback(
    async (cursor?: string | null) => {
      const result = await fetchComments(contentId, cursor);
      return result;
    },
    [contentId],
  );

  const reload = useCallback(async () => {
    setList({ status: 'loading' });
    try {
      const result = await loadPage();
      setList({
        status: 'ready',
        items: result.items,
        nextCursor: result.nextCursor,
      });
    } catch {
      setList({ status: 'error' });
    }
  }, [loadPage]);

  useEffect(() => {
    let cancelled = false;
    setEditingId(null);
    setDraft('');
    setFormError(null);
    setActionError(null);
    setLoginRequired(false);
    setList({ status: 'loading' });

    void fetchCurrentUser().then((current) => {
      if (!cancelled) {
        setUser(current);
      }
    });

    void loadPage()
      .then((result) => {
        if (!cancelled) {
          setList({
            status: 'ready',
            items: result.items,
            nextCursor: result.nextCursor,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setList({ status: 'error' });
        }
      });

    const onAuthChanged = () => {
      void fetchCurrentUser().then((current) => {
        if (!cancelled) {
          setUser(current);
        }
      });
      void reload();
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    };
  }, [contentId, loadPage, reload]);

  const writable = !isPrivate;

  function requireLogin(): void {
    setLoginRequired(true);
    startGoogleLogin(currentReturnTo() || `/content/${contentId}`);
  }

  async function onPost() {
    if (!writable) {
      return;
    }
    if (!user) {
      requireLogin();
      return;
    }
    const error = bodyError(draft);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError(null);
    setActionError(null);
    setPosting(true);
    try {
      await createComment(contentId, draft);
      setDraft('');
      await reload();
    } catch (error) {
      if (error instanceof Error && error.message.endsWith('-401')) {
        requireLogin();
      } else {
        setActionError(COPY.postFailed);
      }
    } finally {
      setPosting(false);
    }
  }

  async function onSave(commentId: string) {
    const error = bodyError(editDraft);
    if (error) {
      setActionError(error);
      return;
    }
    setActionError(null);
    setSaving(true);
    try {
      const updated = await updateComment(commentId, editDraft);
      setList((current) => {
        if (current.status !== 'ready') {
          return current;
        }
        return {
          ...current,
          items: current.items.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        };
      });
      setEditingId(null);
    } catch (error) {
      if (error instanceof Error && error.message.endsWith('-401')) {
        requireLogin();
      } else {
        setActionError(COPY.saveFailed);
      }
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(commentId: string) {
    setActionError(null);
    setDeletingId(commentId);
    try {
      await deleteComment(commentId);
      if (editingId === commentId) {
        setEditingId(null);
      }
      await reload();
    } catch (error) {
      if (error instanceof Error && error.message.endsWith('-401')) {
        requireLogin();
      } else {
        setActionError(COPY.deleteFailed);
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function onToggleLike(commentId: string) {
    setActionError(null);
    setLikingId(commentId);
    try {
      const result = await toggleCommentLike(commentId);
      setList((current) => {
        if (current.status !== 'ready') {
          return current;
        }
        return {
          ...current,
          items: current.items.map((item) =>
            item.id === commentId ? { ...item, ...result } : item,
          ),
        };
      });
    } catch (error) {
      if (error instanceof Error && error.message.endsWith('-401')) {
        requireLogin();
      } else {
        setActionError(COPY.likeFailed);
      }
    } finally {
      setLikingId(null);
    }
  }

  async function onLoadMore() {
    if (list.status !== 'ready' || !list.nextCursor || loadingMore) {
      return;
    }
    setLoadingMore(true);
    setActionError(null);
    try {
      const result = await loadPage(list.nextCursor);
      setList({
        status: 'ready',
        items: [...list.items, ...result.items],
        nextCursor: result.nextCursor,
      });
    } catch {
      setActionError(COPY.loadFailed);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className={styles.section} aria-labelledby="comments-title">
      <h2 id="comments-title" className={styles.title}>
        {COPY.title}
      </h2>

      {writable ? (
        <form
          className={styles.composer}
          onSubmit={(event) => {
            event.preventDefault();
            if (!user) {
              requireLogin();
              return;
            }
            void onPost();
          }}
        >
          {user ? (
            <>
              <textarea
                className={styles.textarea}
                value={draft}
                placeholder={COPY.placeholder}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setFormError(null);
                }}
              />
              <div className={styles.actions}>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={posting}
                >
                  {COPY.post}
                </button>
              </div>
            </>
          ) : (
            <div className={styles.actions}>
              <button
                type="submit"
                className={styles.primaryButton}
              >
                {COPY.write}
              </button>
            </div>
          )}
          {loginRequired ? (
            <p className={styles.notice} role="status">
              {LOGIN_REQUIRED_MESSAGE}
            </p>
          ) : null}
          {formError ? (
            <p className={styles.error} role="alert">
              {formError}
            </p>
          ) : null}
          {actionError ? (
            <p className={styles.error} role="alert">
              {actionError}
            </p>
          ) : null}
        </form>
      ) : actionError ? (
        <p className={styles.error} role="alert">
          {actionError}
        </p>
      ) : null}

      {list.status === 'loading' ? (
        <StatusMessage kind="loading">{COPY.loading}</StatusMessage>
      ) : null}

      {list.status === 'error' ? (
        <StatusMessage kind="error" onRetry={() => void reload()}>
          {COPY.loadFailed}
        </StatusMessage>
      ) : null}

      {list.status === 'ready' && list.items.length === 0 ? (
        <StatusMessage kind="empty">{COPY.empty}</StatusMessage>
      ) : null}

      {list.status === 'ready' && list.items.length > 0 ? (
        <>
          <ul className={styles.list}>
            {list.items.map((comment) => {
              const isOwner = user?.id === comment.author.id;
              const canEdit = writable && isOwner;
              const canDelete =
                writable && (isOwner || user?.role === 'Admin');
              const isEditing = editingId === comment.id;
              const canLike = writable && user != null && !isOwner;

              return (
                <li key={comment.id} className={styles.item}>
                  {comment.author.photoUrl ? (
                    <img
                      className={styles.avatar}
                      src={comment.author.photoUrl}
                      alt=""
                    />
                  ) : (
                    <span className={styles.avatarFallback} aria-hidden="true">
                      {comment.author.name.slice(0, 1)}
                    </span>
                  )}
                  <div>
                    <div className={styles.meta}>
                      <span className={styles.author}>{comment.author.name}</span>
                      <time
                        className={styles.time}
                        dateTime={comment.createdAt}
                      >
                        {formatCommentTime(comment.createdAt)}
                      </time>
                      {comment.editedAt ? (
                        <span className={styles.edited}>(edited)</span>
                      ) : null}
                    </div>
                    {isEditing ? (
                      <div className={styles.composer}>
                        <textarea
                          className={styles.textarea}
                          value={editDraft}
                          onChange={(event) =>
                            setEditDraft(event.target.value)
                          }
                        />
                        <div className={styles.actions}>
                          <button
                            type="button"
                            className={styles.primaryButton}
                            disabled={saving}
                            onClick={() => void onSave(comment.id)}
                          >
                            {COPY.save}
                          </button>
                          <button
                            type="button"
                            className={styles.ghostButton}
                            disabled={saving}
                            onClick={() => {
                              setEditingId(null);
                              setActionError(null);
                            }}
                          >
                            {COPY.cancel}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className={styles.body}>{comment.body}</p>
                    )}
                    {!isEditing ? (
                      <div className={styles.itemActions}>
                        <button
                          type="button"
                          className={
                            comment.likedByMe
                              ? `${styles.likeButton} ${styles.likeButtonActive}`
                              : styles.likeButton
                          }
                          disabled={!canLike || likingId === comment.id}
                          aria-pressed={comment.likedByMe}
                          aria-label={`Like (${comment.likeCount})`}
                          onClick={() => void onToggleLike(comment.id)}
                        >
                          ♥ {comment.likeCount}
                        </button>
                        {canEdit ? (
                          <button
                            type="button"
                            className={styles.textButton}
                            onClick={() => {
                              setEditingId(comment.id);
                              setEditDraft(comment.body);
                              setActionError(null);
                            }}
                          >
                            {COPY.edit}
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            className={styles.dangerButton}
                            disabled={deletingId === comment.id}
                            onClick={() => void onDelete(comment.id)}
                          >
                            {COPY.delete}
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
          {list.nextCursor ? (
            <div className={styles.loadMoreWrap}>
              <button
                type="button"
                className={styles.primaryButton}
                disabled={loadingMore}
                onClick={() => void onLoadMore()}
              >
                {loadingMore ? COPY.loadingMore : COPY.loadMore}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
