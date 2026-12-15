import Link from 'next/link';
import { SiteShell } from '../site-shell';
import * as styles from './privacy-page.css';

export function PrivacyPage() {
  return (
    <SiteShell active="events">
      <section>
        <div className={styles.pageIntro}>
          <h1 className={styles.pageTitle}>Privacy Policy</h1>
          <p className={styles.pageLead}>
            This page is a temporary placeholder for the English privacy policy
            text required by the service.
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
