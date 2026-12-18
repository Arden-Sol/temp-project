import type { Db } from '#prisma/db.js';
import type { TranslationClient } from './translation-client.js';
import {
  buildTranslationUpdate,
  koreanTextsToTranslate,
  type ContentTranslationSource,
} from './translate-content.js';

export async function translateAndSaveContent(
  db: Db,
  client: TranslationClient,
  content: ContentTranslationSource,
): Promise<void> {
  const sources = koreanTextsToTranslate(content);
  if (sources.length === 0) {
    throw new Error(`No Korean text to translate for ${content.id}`);
  }

  const translated = await client.translateKoreanToEnglish(
    sources.map((item) => item.text),
  );
  const update = buildTranslationUpdate(content, translated);

  await db.orm.public.Content.where((row) => row.id.eq(content.id)).update(
    update,
  );
}

export function toContentTranslationSource(row: {
  readonly id: string;
  readonly category: 'Event' | 'Place';
  readonly titleKo: string;
  readonly titleEn: string | null;
  readonly overviewKo: string | null;
  readonly overviewEn: string | null;
  readonly usageHoursKo: string | null;
  readonly usageHoursEn: string | null;
  readonly feeKo: string | null;
  readonly feeEn: string | null;
  readonly closedDaysKo: string | null;
  readonly closedDaysEn: string | null;
  readonly startDate: Date | null;
  readonly endDate: Date | null;
}): ContentTranslationSource {
  return {
    id: row.id,
    category: row.category,
    titleKo: row.titleKo,
    titleEn: row.titleEn,
    overviewKo: row.overviewKo,
    overviewEn: row.overviewEn,
    usageHoursKo: row.usageHoursKo,
    usageHoursEn: row.usageHoursEn,
    feeKo: row.feeKo,
    feeEn: row.feeEn,
    closedDaysKo: row.closedDaysKo,
    closedDaysEn: row.closedDaysEn,
    startDate: row.startDate,
    endDate: row.endDate,
  };
}
