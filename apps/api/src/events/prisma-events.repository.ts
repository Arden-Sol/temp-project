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
import type {
  ContentDetailRecord,
  ContentImageRecord,
  EventRecord,
  ListEventsInput,
  PublicNuriTypeValue,
} from './events.types.js';

const PUBLIC_NURI_TYPES = new Set<PublicNuriTypeValue>([
  'Type1',
  'Type2',
  'Type3',
  'Type4',
  'Unknown',
]);

function toPublicNuriType(value: string): PublicNuriTypeValue {
  if (PUBLIC_NURI_TYPES.has(value as PublicNuriTypeValue)) {
    return value as PublicNuriTypeValue;
  }
  return 'Unknown';
}

@Injectable()
export class PrismaEventsRepository extends EventsRepository {
  async findContentById(id: string): Promise<ContentDetailRecord | null> {
    const row = await db.orm.public.Content.where((content) =>
      content.id.eq(id),
    ).first();

    if (!row) {
      return null;
    }

    const imageRows = await db.orm.public.ContentImage.where((image) =>
      image.contentId.eq(id),
    )
      .orderBy([
        (image) => image.sortOrder.asc(),
        (image) => image.id.asc(),
      ])
      .all();

    const images: ContentImageRecord[] = imageRows.map((image) => ({
      id: image.id,
      imageUrl: image.imageUrl,
      thumbnailUrl: image.thumbnailUrl,
      publicNuriType: toPublicNuriType(image.publicNuriType),
      sortOrder: image.sortOrder,
    }));

    return {
      id: row.id,
      category: row.category,
      titleKo: row.titleKo,
      titleEn: row.titleEn,
      areaCode: row.areaCode,
      isPrivate: row.isPrivate,
      startDate: row.startDate ? toDateOnlyString(row.startDate) : null,
      endDate: row.endDate ? toDateOnlyString(row.endDate) : null,
      overviewKo: row.overviewKo,
      overviewEn: row.overviewEn,
      usageHoursKo: row.usageHoursKo,
      usageHoursEn: row.usageHoursEn,
      feeKo: row.feeKo,
      feeEn: row.feeEn,
      closedDaysKo: row.closedDaysKo,
      closedDaysEn: row.closedDaysEn,
      homepageUrl: row.homepageUrl,
      address: row.address,
      latitude: row.latitude,
      longitude: row.longitude,
      viewCount: row.viewCount,
      images,
    };
  }

  async incrementPublicViewCount(id: string): Promise<number | null> {
    const plan = db.raw.sql`
      UPDATE "public"."Content"
      SET "viewCount" = "viewCount" + 1
      WHERE "id" = ${id} AND "isPrivate" = false
      RETURNING "viewCount"
    `
      .returnsRow({ viewCount: 'pg/int4@1' })
      .build();

    for await (const row of db.query(plan)) {
      return row.viewCount;
    }
    return null;
  }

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
        (row): row is typeof row & { titleEn: string; startDate: Date } =>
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
