import type { EventRecord, ListEventsInput } from './events.types.js';

export abstract class EventsRepository {
  abstract findListableEvents(
    input: ListEventsInput,
  ): Promise<readonly EventRecord[]>;
}
