import Link from 'next/link';
import * as styles from '../styles/layout.css';

type SiteHeaderProps = {
  active: 'events' | 'places';
};

export function SiteHeader({ active }: SiteHeaderProps) {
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
          <button type="button" className={styles.loginButton}>
            Log in
          </button>
        </nav>
      </div>
    </header>
  );
}
