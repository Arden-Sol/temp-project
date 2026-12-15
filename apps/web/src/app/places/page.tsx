import { SiteShell } from '../../components/site-shell';
import * as styles from '../../styles/events.css';

export default function PlacesPage() {
  return (
    <SiteShell active="places">
      <section>
        <div className={styles.pageIntro}>
          <h1 className={styles.pageTitle}>Places</h1>
          <p className={styles.pageLead}>
            Browse destinations across Korea. The places list will be available
            in a later update.
          </p>
        </div>
        <div className={styles.status} role="status">
          Places list is not available yet.
        </div>
      </section>
    </SiteShell>
  );
}
