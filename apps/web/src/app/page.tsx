import { SiteShell } from '../components/site-shell';
import { EventsListPanel } from '../components/events/events-list-panel';

export default function HomePage() {
  return (
    <SiteShell active="events">
      <EventsListPanel />
    </SiteShell>
  );
}
