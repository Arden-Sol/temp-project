import { Injectable } from '@nestjs/common';
import { findListableEventPage } from './events-list.query.js';
import { EventsRepository } from './events.repository.js';
import type { EventRecord, ListEventsInput } from './events.types.js';

/** 단위 테스트용. 이미 번역·공개된 행사만 넣는다. */
@Injectable()
export class InMemoryEventsRepository extends EventsRepository {
  private records: EventRecord[] = [];

  seed(records: readonly EventRecord[]): void {
    this.records = [...records];
  }

  async findListableEvents(
    input: ListEventsInput,
  ): Promise<readonly EventRecord[]> {
    return findListableEventPage(this.records, input);
  }
}
