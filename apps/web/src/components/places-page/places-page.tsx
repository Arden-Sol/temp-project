import { SiteShell } from '../site-shell';
import * as styles from './places-page.css';

export function PlacesPage() {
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
