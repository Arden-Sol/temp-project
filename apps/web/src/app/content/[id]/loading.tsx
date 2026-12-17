import { SiteShell } from '../../../components/site-shell';
import * as styles from '../../../components/content-detail-page/content-detail-page.css';

export default function Loading() {
  return (
    <SiteShell active="events">
      <div className={`${styles.status} ${styles.loading}`} role="status">
        Loading details…
      </div>
    </SiteShell>
  );
}
