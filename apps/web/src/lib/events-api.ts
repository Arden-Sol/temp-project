import { graphqlClient } from './graphql';
import { EventsListDocument } from '../graphql/events.graphql';
import type { EventsListQuery } from '../gql/graphql';

export type EventListItem = EventsListQuery['events']['items'][number];

export type FetchEventsParams = {
  search?: string;
  areaCode?: string;
  periodFrom?: string;
  periodTo?: string;
  limit?: number;
  cursor?: string | null;
};

export async function fetchEvents(params: FetchEventsParams = {}) {
  const data = await graphqlClient.request(EventsListDocument, {
    search: params.search || undefined,
    areaCode: params.areaCode || undefined,
    periodFrom: params.periodFrom || undefined,
    periodTo: params.periodTo || undefined,
    limit: params.limit ?? 10,
    cursor: params.cursor || undefined,
  });

  return data.events;
}

export type EventSort = 'ongoingFirst' | 'startDate';

/** API returns ongoing-first. Optional client re-sort by start date only. */
export function sortEventItems(
  items: readonly EventListItem[],
  sort: EventSort,
): EventListItem[] {
  if (sort === 'ongoingFirst') {
    return [...items];
  }

  return [...items].sort((a, b) => {
    const byStart = a.startDate.localeCompare(b.startDate);
    if (byStart !== 0) {
      return byStart;
    }
    return a.id.localeCompare(b.id);
  });
}
