'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  DELETE_ACCOUNT_CONFIRM,
  DELETE_ACCOUNT_FAILED,
  LOGIN_ERROR_MESSAGE,
  LOGIN_NOTICE,
  deleteAccount,
  fetchCurrentUser,
  logout,
  notifyAuthChanged,
  startGoogleLogin,
  type AuthUser,
} from '../../lib/auth-api';
import * as styles from './site-header.css';

type SiteHeaderProps = {
  active: 'events' | 'places';
};

export function SiteHeader({ active }: SiteHeaderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [deleteError, setDeleteError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchCurrentUser().then((current) => {
      if (!cancelled) {
        setUser(current);
      }
    });
    setLoginError(
      new URLSearchParams(window.location.search).get('loginError') === '1',
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const returnTo = () =>
    `${window.location.pathname}${window.location.search.replace(/([?&])loginError=1&?/, '$1').replace(/[?&]$/, '')}`;

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.brand}>
          Nori
        </Link>
        <nav className={styles.nav} aria-label="Categories">
          <Link
            href="/"
            className={`${styles.tab} ${active === 'events' ? styles.tabActive : ''}`}
            aria-current={active === 'events' ? 'page' : undefined}
          >
            Events
          </Link>
          <Link
            href="/places"
            className={`${styles.tab} ${active === 'places' ? styles.tabActive : ''}`}
            aria-current={active === 'places' ? 'page' : undefined}
          >
            Places
          </Link>
          {user ? (
            <div className={styles.profileWrap}>
              <button
                type="button"
                className={styles.avatarButton}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {user.photoUrl ? (
                  <img
                    className={styles.avatar}
                    src={user.photoUrl}
                    alt={user.name}
                  />
                ) : (
                  <span className={styles.avatarFallback}>
                    {user.name.slice(0, 1)}
                  </span>
                )}
              </button>
              {menuOpen ? (
                <div className={styles.menu} role="menu">
                  <button
                    type="button"
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => {
                      void logout().then(() => {
                        setUser(null);
                        setMenuOpen(false);
                        notifyAuthChanged();
                      });
                    }}
                  >
                    Log out
                  </button>
                  <button
                    type="button"
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => {
                      setConfirmDelete(true);
                      setMenuOpen(false);
                      setDeleteError(false);
                    }}
                  >
                    Delete account
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className={styles.loginWrap}>
              <button
                type="button"
                className={styles.loginButton}
                onClick={() => startGoogleLogin(returnTo() || '/')}
              >
                Log in
              </button>
              <p className={styles.loginNotice}>{LOGIN_NOTICE}</p>
            </div>
          )}
        </nav>
      </div>
      {loginError ? (
        <p className={styles.banner} role="status">
          {LOGIN_ERROR_MESSAGE}
        </p>
      ) : null}
      {deleteError ? (
        <p className={styles.banner} role="status">
          {DELETE_ACCOUNT_FAILED}
        </p>
      ) : null}
      {confirmDelete ? (
        <div className={styles.dialogBackdrop}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
          >
            <p id="delete-account-title">{DELETE_ACCOUNT_CONFIRM}</p>
            <div className={styles.dialogActions}>
              <button
                type="button"
                className={styles.loginButton}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.dangerButton}
                onClick={() => {
                  void deleteAccount().then((ok) => {
                    if (!ok) {
                      setDeleteError(true);
                      setConfirmDelete(false);
                      return;
                    }
                    setUser(null);
                    setConfirmDelete(false);
                    notifyAuthChanged();
                  });
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
