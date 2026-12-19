import type { CSSProperties, ReactNode } from 'react';
import * as styles from './status-message.css';

type StatusMessageProps = {
  kind: 'loading' | 'empty' | 'error';
  children: ReactNode;
  onRetry?: () => void;
  style?: CSSProperties;
};

const KIND_CLASS = {
  loading: `${styles.status} ${styles.loading}`,
  empty: styles.status,
  error: `${styles.status} ${styles.statusError}`,
} as const;

export function StatusMessage({
  kind,
  children,
  onRetry,
  style,
}: StatusMessageProps) {
  return (
    <div
      className={KIND_CLASS[kind]}
      role={kind === 'error' ? 'alert' : 'status'}
      style={style}
    >
      <p className={styles.message}>{children}</p>
      {kind === 'error' && onRetry ? (
        <button type="button" className={styles.retryButton} onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}
