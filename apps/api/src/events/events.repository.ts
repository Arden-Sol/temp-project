import type {
  ContentDetailRecord,
  EventRecord,
  ListEventsInput,
} from './events.types.js';

export abstract class EventsRepository {
  abstract findListableEvents(
    input: ListEventsInput,
  ): Promise<readonly EventRecord[]>;

  abstract findContentById(id: string): Promise<ContentDetailRecord | null>;
}
