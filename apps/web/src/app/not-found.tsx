import Link from 'next/link';
import { SiteShell } from '../components/site-shell';
import * as styles from '../styles/events.css';

export default function NotFound() {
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
          <Link href="/">Back to events</Link>
        </p>
      </section>
    </SiteShell>
  );
}
