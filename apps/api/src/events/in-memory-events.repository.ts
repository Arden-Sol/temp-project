import { Injectable } from '@nestjs/common';
import { findListableEventPage } from './events-list.query.js';
import { EventsRepository } from './events.repository.js';
import type {
  ContentDetailRecord,
  EventRecord,
  ListEventsInput,
} from './events.types.js';

/** 단위 테스트용. 이미 번역·공개된 행사만 넣는다. */
@Injectable()
export class InMemoryEventsRepository extends EventsRepository {
  private records: EventRecord[] = [];
  private details: ContentDetailRecord[] = [];

  seed(records: readonly EventRecord[]): void {
    this.records = [...records];
  }

  seedDetails(details: readonly ContentDetailRecord[]): void {
    this.details = [...details];
  }

  async findListableEvents(
    input: ListEventsInput,
  ): Promise<readonly EventRecord[]> {
    return findListableEventPage(this.records, input);
  }

  async findContentById(id: string): Promise<ContentDetailRecord | null> {
    return this.details.find((item) => item.id === id) ?? null;
  }
}
