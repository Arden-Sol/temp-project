import type { ReactNode } from 'react';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import * as styles from '../styles/layout.css';

type SiteShellProps = {
  active: 'events' | 'places';
  children: ReactNode;
};

export function SiteShell({ active, children }: SiteShellProps) {
  return (
    <div className={styles.shell}>
      <SiteHeader active={active} />
      <main className={styles.main}>{children}</main>
      <SiteFooter />
    </div>
  );
}
