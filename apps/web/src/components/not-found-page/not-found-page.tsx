import Link from 'next/link';
import { SiteShell } from '../site-shell';
import * as styles from './not-found-page.css';

export function NotFoundPage() {
  return (
    <SiteShell active="events">
      <section>
        <div className={styles.pageIntro}>
          <h1 className={styles.pageTitle}>Page not found</h1>
          <p className={styles.pageLead}>
            The page you requested does not exist.
          </p>
        </div>
        <p>
          <Link href="/" className={styles.backLink}>
            Back to events
          </Link>
        </p>
      </section>
    </SiteShell>
  );
}
