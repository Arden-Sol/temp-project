export type AuthUser = {
  id: number;
  name: string;
  photoUrl: string | null;
  role: 'Member' | 'Admin';
};

export const LOGIN_ERROR_MESSAGE =
  'Sign-in was cancelled or failed. Please try again.';
export const LOGIN_NOTICE =
  'Your Google name and profile photo will be shown with your comments.';
export const DELETE_ACCOUNT_CONFIRM =
  'Delete your account? Your comments will be removed and cannot be restored.';
export const DELETE_ACCOUNT_FAILED =
  'Could not delete your account. Please try again.';
export const LOGIN_REQUIRED_MESSAGE = 'Please sign in to continue.';
export const AUTH_CHANGED_EVENT = 'nori:auth-changed';

export function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch('/api/auth/me', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { user: AuthUser | null };
  return data.user;
}

export function startGoogleLogin(returnTo: string): void {
  const params = new URLSearchParams({ returnTo });
  window.location.assign(`/api/auth/google?${params.toString()}`);
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function deleteAccount(): Promise<boolean> {
  const response = await fetch('/api/auth/delete-account', {
    method: 'POST',
    credentials: 'include',
  });
  return response.ok;
}
