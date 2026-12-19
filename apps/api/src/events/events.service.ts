import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { toContentDetail } from './events-detail.query.js';
import {
  kstDateString,
  normalizeEventListLimit,
  toEventListResult,
} from './events-list.query.js';
import { EventsRepository } from './events.repository.js';
import type {
  ContentDetail,
  EventListResult,
  ListEventsInput,
} from './events.types.js';

@Injectable()
export class EventsService {
  constructor(
    @Inject(EventsRepository)
    private readonly eventsRepository: EventsRepository,
  ) {}

  async getContent(
    id: string,
    now: Date = new Date(),
  ): Promise<ContentDetail | null> {
    const trimmed = id.trim();
    if (trimmed.length === 0) {
      throw new BadRequestException('Content id is required');
    }

    const record = await this.eventsRepository.findContentById(trimmed);
    if (!record) {
      return null;
    }
    return toContentDetail(record, now);
  }

  /** 상세 화면을 열 때마다 1씩 센다. 비공개는 세지 않고 기존 값을 돌려준다. 없으면 null. */
  async recordContentView(id: string): Promise<number | null> {
    const trimmed = id.trim();
    if (trimmed.length === 0) {
      throw new BadRequestException('Content id is required');
    }

    const viewCount =
      await this.eventsRepository.incrementPublicViewCount(trimmed);
    if (viewCount != null) {
      return viewCount;
    }
    const record = await this.eventsRepository.findContentById(trimmed);
    return record ? record.viewCount : null;
  }

  async listEvents(input: ListEventsInput = {}): Promise<EventListResult> {
    const limit = normalizeEventListLimit(input.limit);
    const todayKst = kstDateString(input.now ?? new Date());

    try {
      const rows = await this.eventsRepository.findListableEvents({
        search: input.search,
        areaCode: input.areaCode,
        periodFrom: input.periodFrom,
        periodTo: input.periodTo,
        cursor: input.cursor,
        limit,
        now: input.now,
      });
      return toEventListResult(rows, limit, todayKst);
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message === 'Invalid event list cursor' ||
          error.message.startsWith('Invalid period') ||
          error.message.startsWith('Invalid periodFrom') ||
          error.message.startsWith('Invalid periodTo')
        ) {
          throw new BadRequestException(error.message);
        }
      }
      throw error;
    }
  }
}
