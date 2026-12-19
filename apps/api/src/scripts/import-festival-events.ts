import { readFileSync } from 'node:fs';
import { db } from '#prisma/db.js';
import { config } from '#config';
import {
  isEventEnded,
  kstDateString,
  toDateOnlyString,
} from '../events/events-list.query.js';
import { parseCsv } from '../tourapi/csv.js';
import {
  areaCodeFromLegalDong,
  emptyToNull,
  extractHomepage,
  joinAddress,
  parseCoordinate,
  parseTourDate,
  stripHtml,
  toPublicNuriType,
  type RegionName,
} from '../tourapi/festival-import.js';
import { KorServiceClient } from '../tourapi/kor-service-client.js';
import { createTranslationClient } from '../translation/create-translation-client.js';
import type { TranslationClient } from '../translation/translation-client.js';
import {
  toContentTranslationSource,
  translateAndSaveContent,
} from '../translation/translate-and-save.js';



const MAX_IMAGES = 10;
const EVENT_CONTENT_TYPE_ID = '15';

type ListRow = {
  readonly id: string;
  readonly titleKo: string;
  readonly areaCode: string;
  readonly address: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly representativeImageUrl: string | null;
  readonly thumbnailUrl: string | null;
  readonly publicNuriType: ReturnType<typeof toPublicNuriType>;
};

function argumentValue(flag: string): string {
  const index = process.argv.indexOf(flag);
  const value = index >= 0 ? process.argv[index + 1] : undefined;
  if (!value) {
    throw new Error(`Missing ${flag}`);
  }
  return value;
}

function loadRegions(path: string): Map<string, RegionName> {
  const rows = parseCsv(readFileSync(path, 'utf8'));
  const regions = new Map<string, RegionName>();
  for (const row of rows) {
    regions.set(`${row.lDongRegnCd}:${row.lDongSignguCd}`, {
      regionName: row.lDongRegnNm ?? '',
      signguName: row.lDongSignguNm ?? '',
    });
  }
  return regions;
}

function loadList(path: string, regions: Map<string, RegionName>): ListRow[] {
  return parseCsv(readFileSync(path, 'utf8')).map((row) => {
    const region = regions.get(`${row.lDongRegnCd}:${row.lDongSignguCd}`);
    if (!region) {
      throw new Error(
        `Unknown legal dong ${row.lDongRegnCd}/${row.lDongSignguCd} for ${row.contentid}`,
      );
    }
    const startDate = parseTourDate(row.eventstartdate ?? '');
    return {
      id: row.contentid ?? '',
      titleKo: row.title ?? '',
      areaCode: areaCodeFromLegalDong(row.lDongRegnCd ?? '', region),
      address: joinAddress(row.addr1 ?? '', row.addr2 ?? ''),
      latitude: parseCoordinate(row.mapy ?? ''),
      longitude: parseCoordinate(row.mapx ?? ''),
      startDate,
      endDate: row.eventenddate?.trim()
        ? parseTourDate(row.eventenddate.trim())
        : startDate,
      representativeImageUrl: emptyToNull(row.firstimage),
      thumbnailUrl: emptyToNull(row.firstimage2),
      publicNuriType: toPublicNuriType(row.cpyrhtDivCd),
    };
  });
}

async function upsertListRow(row: ListRow): Promise<void> {
  const existing = await db.orm.public.Content.where((content) =>
    content.id.eq(row.id),
  ).first();

  const listFields = {
    category: 'Event' as const,
    sourceContentTypeId: 15,
    titleKo: row.titleKo,
    areaCode: row.areaCode,
    representativeImageUrl: row.representativeImageUrl,
    isPrivate: false,
    startDate: row.startDate,
    endDate: row.endDate,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
  };

  if (!existing) {
    await db.orm.public.Content.create({
      id: row.id,
      ...listFields,
    });
  } else {
    await db.orm.public.Content.where((content) => content.id.eq(row.id)).update(
      listFields,
    );
  }

  const images = await db.orm.public.ContentImage.where((image) =>
    image.contentId.eq(row.id),
  ).all();
  if (images.length === 0 && row.representativeImageUrl) {
    await db.orm.public.ContentImage.create({
      id: crypto.randomUUID(),
      contentId: row.id,
      imageUrl: row.representativeImageUrl,
      thumbnailUrl: row.thumbnailUrl,
      publicNuriType: row.publicNuriType,
      sortOrder: 0,
    });
  }
}

async function applyDetails(
  client: KorServiceClient,
  contentId: string,
): Promise<void> {
  const common = await client.detailCommon(contentId);
  const intro = await client.detailIntro(contentId, EVENT_CONTENT_TYPE_ID);
  const imageRows = await client.detailImages(contentId);

  await db.orm.public.Content.where((content) => content.id.eq(contentId)).update({
    overviewKo: emptyToNull(stripHtml(common?.overview ?? '')),
    homepageUrl: extractHomepage(common?.homepage),
    usageHoursKo: emptyToNull(stripHtml(intro?.playtime ?? '')),
    feeKo: emptyToNull(stripHtml(intro?.usetimefestival ?? '')),
  });

  const images = imageRows
    .map((image) => ({
      imageUrl: emptyToNull(image.originimgurl),
      thumbnailUrl: emptyToNull(image.smallimageurl),
      publicNuriType: toPublicNuriType(image.cpyrhtDivCd),
      serialnum: image.serialnum ?? '',
    }))
    .filter((image): image is typeof image & { imageUrl: string } => image.imageUrl != null)
    .sort((left, right) => left.serialnum.localeCompare(right.serialnum))
    .slice(0, MAX_IMAGES);

  if (images.length === 0) {
    return;
  }

  await db.orm.public.ContentImage.where((image) =>
    image.contentId.eq(contentId),
  ).deleteAll();

  for (const [index, image] of images.entries()) {
    await db.orm.public.ContentImage.create({
      id: crypto.randomUUID(),
      contentId,
      imageUrl: image.imageUrl,
      thumbnailUrl: image.thumbnailUrl,
      publicNuriType: image.publicNuriType,
      sortOrder: index,
    });
  }

  const representative = images[0];
  if (representative) {
    await db.orm.public.Content.where((content) => content.id.eq(contentId)).update({
      representativeImageUrl: representative.imageUrl,
    });
  }
}

function isListRowEnded(row: ListRow, todayKst: string): boolean {
  return isEventEnded(
    {
      id: row.id,
      titleKo: row.titleKo,
      titleEn: '',
      areaCode: row.areaCode,
      startDate: toDateOnlyString(row.startDate),
      endDate: toDateOnlyString(row.endDate),
      representativeImageUrl: row.representativeImageUrl,
    },
    todayKst,
  );
}

async function translateImportedContent(
  contentId: string,
  translateClient: TranslationClient,
): Promise<void> {
  const row = await db.orm.public.Content.where((content) =>
    content.id.eq(contentId),
  ).first();
  if (row == null) {
    return;
  }

  const source = toContentTranslationSource(row);
  try {
    await translateAndSaveContent(db, translateClient, source);
    console.log(`Translated ${contentId}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    // 새 항목은 titleEn이 비어 목록에 나오지 않는다. 이전 영문이 있으면 DB에 그대로 남는다.
    console.error(`Translate failed for ${contentId}: ${message}`);
    throw error;
  }
}

async function main(): Promise<void> {
  const regions = loadRegions(argumentValue('--regions'));
  const allRows = loadList(argumentValue('--list'), regions);
  const todayKst = kstDateString();
  const rows = allRows.filter((row) => !isListRowEnded(row, todayKst));
  const skippedEnded = allRows.length - rows.length;
  console.log(
    `Importing ${rows.length} events from the list CSV (skippedEnded=${skippedEnded})`,
  );

  for (const row of rows) {
    await upsertListRow(row);
  }
  console.log('List rows saved. Detail fields stay empty until each id is fetched.');

  const translateClient = createTranslationClient();
  console.log('Using temporary MyMemory translation provider');

  const client = new KorServiceClient(config.API_KEY);
  const failures: string[] = [];
  for (const row of rows) {
    try {
      await applyDetails(client, row.id);
      console.log(`Detailed ${row.id} (${client.callCount} calls)`);
      await translateImportedContent(row.id, translateClient);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      failures.push(`${row.id}: ${message}`);
      console.error(`Import failed for ${row.id}: ${message}`);
    }
  }

  console.log(
    `Done. calls=${client.callCount} failed=${failures.length} of ${rows.length} translateChars=${translateClient.characterCount}`,
  );
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

try {
  await main();
} finally {
  await db.close();
}
