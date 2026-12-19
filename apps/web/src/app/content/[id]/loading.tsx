import { SiteShell } from '../../../components/site-shell';
import { StatusMessage } from '../../../components/status-message';

export default function Loading() {
  return (
    <SiteShell active="events">
      <StatusMessage kind="loading">Loading details…</StatusMessage>
    </SiteShell>
  );
}
