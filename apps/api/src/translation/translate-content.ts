import {
  effectiveEndDate,
  isEventEnded,
  kstDateString,
  toDateOnlyString,
} from '../events/events-list.query.js';

export const GOOGLE_NMT_FREE_MONTHLY_CHARS = 500_000;

export type TranslatableField =
  | 'title'
  | 'overview'
  | 'usageHours'
  | 'fee'
  | 'closedDays';

export type ContentTranslationSource = {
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
};

export type ContentTranslationUpdate = {
  readonly titleEn?: string;
  readonly overviewEn?: string | null;
  readonly usageHoursEn?: string | null;
  readonly feeEn?: string | null;
  readonly closedDaysEn?: string | null;
};

const FIELD_SPECS: ReadonlyArray<{
  readonly field: TranslatableField;
  readonly ko: keyof ContentTranslationSource;
  readonly en: keyof ContentTranslationUpdate;
}> = [
  { field: 'title', ko: 'titleKo', en: 'titleEn' },
  { field: 'overview', ko: 'overviewKo', en: 'overviewEn' },
  { field: 'usageHours', ko: 'usageHoursKo', en: 'usageHoursEn' },
  { field: 'fee', ko: 'feeKo', en: 'feeEn' },
  { field: 'closedDays', ko: 'closedDaysKo', en: 'closedDaysEn' },
];

/** 유니코드 코드 포인트 수 (Google Translation 과금 단위와 동일) */
export function countCodePoints(text: string): number {
  return Array.from(text).length;
}

export function normalizeKoreanField(value: string | null | undefined): string | null {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function needsTranslation(content: ContentTranslationSource): boolean {
  return normalizeKoreanField(content.titleEn) == null;
}

export function isContentEligibleForTranslation(
  content: ContentTranslationSource,
  todayKst: string = kstDateString(),
): boolean {
  if (content.category === 'Place') {
    return true;
  }
  if (content.startDate == null) {
    return false;
  }
  return !isEventEnded(
    {
      id: content.id,
      titleKo: content.titleKo,
      titleEn: content.titleEn ?? '',
      areaCode: '',
      startDate: toDateOnlyString(content.startDate),
      endDate:
        content.endDate == null ? null : toDateOnlyString(content.endDate),
      representativeImageUrl: null,
    },
    todayKst,
  );
}

export function koreanTextsToTranslate(
  content: ContentTranslationSource,
): ReadonlyArray<{ readonly field: TranslatableField; readonly text: string }> {
  const texts: Array<{ field: TranslatableField; text: string }> = [];
  for (const spec of FIELD_SPECS) {
    const korean = normalizeKoreanField(
      content[spec.ko] as string | null | undefined,
    );
    if (korean == null) {
      continue;
    }
    texts.push({ field: spec.field, text: korean });
  }
  return texts;
}

export function countContentTranslationChars(
  content: ContentTranslationSource,
): number {
  return koreanTextsToTranslate(content).reduce(
    (sum, item) => sum + countCodePoints(item.text),
    0,
  );
}

export function buildTranslationUpdate(
  content: ContentTranslationSource,
  translated: ReadonlyArray<string>,
): ContentTranslationUpdate {
  const sources = koreanTextsToTranslate(content);
  if (translated.length !== sources.length) {
    throw new Error(
      `Translation count mismatch for ${content.id}: expected ${sources.length}, got ${translated.length}`,
    );
  }

  let titleEn: string | undefined;
  let overviewEn: string | null | undefined;
  let usageHoursEn: string | null | undefined;
  let feeEn: string | null | undefined;
  let closedDaysEn: string | null | undefined;

  for (const [index, source] of sources.entries()) {
    const english = translated[index]?.trim() ?? '';
    if (english.length === 0) {
      throw new Error(`Empty translation for ${content.id}.${source.field}`);
    }
    switch (source.field) {
      case 'title':
        titleEn = english;
        break;
      case 'overview':
        overviewEn = english;
        break;
      case 'usageHours':
        usageHoursEn = english;
        break;
      case 'fee':
        feeEn = english;
        break;
      case 'closedDays':
        closedDaysEn = english;
        break;
    }
  }

  if (titleEn == null) {
    throw new Error(`titleEn is required after translating ${content.id}`);
  }

  return {
    titleEn,
    ...(overviewEn !== undefined ? { overviewEn } : {}),
    ...(usageHoursEn !== undefined ? { usageHoursEn } : {}),
    ...(feeEn !== undefined ? { feeEn } : {}),
    ...(closedDaysEn !== undefined ? { closedDaysEn } : {}),
  };
}

export function selectContentsWithinCharBudget(
  contents: readonly ContentTranslationSource[],
  maxChars: number,
  todayKst: string = kstDateString(),
): {
  readonly selected: ContentTranslationSource[];
  readonly skippedForBudget: number;
  readonly skippedEndedOrIneligible: number;
  readonly alreadyTranslated: number;
  readonly usedChars: number;
} {
  const selected: ContentTranslationSource[] = [];
  let usedChars = 0;
  let skippedForBudget = 0;
  let skippedEndedOrIneligible = 0;
  let alreadyTranslated = 0;
  let budgetReached = false;

  for (const content of contents) {
    if (!needsTranslation(content)) {
      alreadyTranslated += 1;
      continue;
    }
    if (!isContentEligibleForTranslation(content, todayKst)) {
      skippedEndedOrIneligible += 1;
      continue;
    }
    const chars = countContentTranslationChars(content);
    if (chars === 0) {
      skippedEndedOrIneligible += 1;
      continue;
    }
    if (budgetReached || usedChars + chars > maxChars) {
      budgetReached = true;
      skippedForBudget += 1;
      continue;
    }
    selected.push(content);
    usedChars += chars;
  }

  return {
    selected,
    skippedForBudget,
    skippedEndedOrIneligible,
    alreadyTranslated,
    usedChars,
  };
}

export function contentEffectiveEndDate(
  content: ContentTranslationSource,
): string | null {
  if (content.startDate == null) {
    return null;
  }
  return effectiveEndDate({
    id: content.id,
    titleKo: content.titleKo,
    titleEn: content.titleEn ?? '',
    areaCode: '',
    startDate: toDateOnlyString(content.startDate),
    endDate: content.endDate == null ? null : toDateOnlyString(content.endDate),
    representativeImageUrl: null,
  });
}
