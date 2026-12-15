import Link from 'next/link';
import * as styles from '../styles/layout.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p>Data source: Korea Tourism Organization (TourAPI)</p>
        <Link href="/privacy" className={styles.footerLink}>
          Privacy Policy
        </Link>
      </div>
    </footer>
  );
}
