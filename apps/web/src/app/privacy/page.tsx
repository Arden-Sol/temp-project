import Link from 'next/link';
import { SiteShell } from '../../components/site-shell';
import * as styles from '../../styles/events.css';

export default function PrivacyPage() {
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
          <Link href="/">Back to events</Link>
        </p>
      </section>
    </SiteShell>
  );
}
