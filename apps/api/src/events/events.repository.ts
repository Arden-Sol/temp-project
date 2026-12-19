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

  /** 공개 콘텐츠의 조회수를 1 올리고 새 값을 돌려준다. 없거나 비공개면 null. */
  abstract incrementPublicViewCount(id: string): Promise<number | null>;
}
