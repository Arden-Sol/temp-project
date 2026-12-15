import { Injectable } from '@nestjs/common';
import { and, or } from '@prisma/orm-postgres/orm-client';
import { db } from '#prisma/db.js';
import {
  assertDateOnly,
  escapeLikePattern,
  findListableEventPage,
  kstDateString,
  toDateOnlyString,
} from './events-list.query.js';
import { EventsRepository } from './events.repository.js';
import type { EventRecord, ListEventsInput } from './events.types.js';

@Injectable()
export class PrismaEventsRepository extends EventsRepository {
  async findListableEvents(
    input: ListEventsInput,
  ): Promise<readonly EventRecord[]> {
    const todayKst = kstDateString(input.now ?? new Date());
    const todayStart = new Date(`${todayKst}T00:00:00.000Z`);
    const search = input.search?.trim() ?? '';
    const areaCode = input.areaCode?.trim() || undefined;
    const periodFrom = assertDateOnly(input.periodFrom, 'periodFrom');
    const periodTo = assertDateOnly(input.periodTo, 'periodTo');

    if (periodFrom && periodTo && periodFrom > periodTo) {
      throw new Error('Invalid period: periodFrom must be <= periodTo');
    }

    const rows = await db.orm.public.Content.where((content) => {
      const conditions = [
        content.category.eq('Event'),
        content.isPrivate.eq(false),
        content.titleEn.isNotNull(),
        content.startDate.isNotNull(),
        or(
          and(content.endDate.isNotNull(), content.endDate.gte(todayStart)),
          and(content.endDate.isNull(), content.startDate.gte(todayStart)),
        ),
      ];

      if (search.length > 0) {
        const pattern = `%${escapeLikePattern(search)}%`;
        conditions.push(
          or(content.titleEn.ilike(pattern), content.titleKo.ilike(pattern)),
        );
      }

      if (areaCode) {
        conditions.push(content.areaCode.eq(areaCode));
      }

      if (periodTo) {
        conditions.push(
          content.startDate.lte(new Date(`${periodTo}T00:00:00.000Z`)),
        );
      }

      if (periodFrom) {
        const fromDate = new Date(`${periodFrom}T00:00:00.000Z`);
        conditions.push(
          or(
            and(content.endDate.isNotNull(), content.endDate.gte(fromDate)),
            and(content.endDate.isNull(), content.startDate.gte(fromDate)),
          ),
        );
      }

      return and(...conditions);
    })
      .orderBy([
        (content) => content.startDate.asc(),
        (content) => content.id.asc(),
      ])
      .all();

    const records: EventRecord[] = rows
      .filter(
        (
          row,
        ): row is typeof row & { titleEn: string; startDate: Date } =>
          row.titleEn != null && row.startDate != null,
      )
      .map((row) => ({
        id: row.id,
        titleKo: row.titleKo,
        titleEn: row.titleEn,
        areaCode: row.areaCode,
        representativeImageUrl: row.representativeImageUrl,
        startDate: toDateOnlyString(row.startDate),
        endDate: row.endDate ? toDateOnlyString(row.endDate) : null,
      }));

    // 진행 중 우선 정렬·커서는 공통 파이프라인으로 맞춘다.
    return findListableEventPage(records, input);
  }
}
