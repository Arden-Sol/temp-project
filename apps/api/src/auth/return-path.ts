export function safeReturnPath(
  value: string | undefined,
  frontendOrigin: string,
): string {
  if (!value) {
    return '/';
  }

  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return '/';
  }

  try {
    const url = new URL(trimmed, frontendOrigin);
    if (url.origin !== new URL(frontendOrigin).origin) {
      return '/';
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/';
  }
}

export function withLoginError(path: string): string {
  const url = new URL(path, 'http://nori.local');
  url.searchParams.set('loginError', '1');
  return `${url.pathname}${url.search}${url.hash}`;
}
