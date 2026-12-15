import { regionEnFromAreaCode } from './area-codes.js';
import type {
  EventCursor,
  EventListItem,
  EventListResult,
  EventRecord,
  ListEventsInput,
} from './events.types.js';
import {
  DATE_ONLY_PATTERN,
  DEFAULT_EVENT_LIST_LIMIT,
  MAX_EVENT_LIST_LIMIT,
} from './events.types.js';

export function normalizeEventListLimit(limit?: number): number {
  if (limit === undefined) {
    return DEFAULT_EVENT_LIST_LIMIT;
  }
  return Math.min(Math.max(1, Math.floor(limit)), MAX_EVENT_LIST_LIMIT);
}

/** KST 기준 오늘 날짜 YYYY-MM-DD */
export function kstDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function toDateOnlyString(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function assertDateOnly(
  value: string | undefined,
  field: string,
): string | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  const trimmed = value.trim();
  if (!DATE_ONLY_PATTERN.test(trimmed)) {
    throw new Error(`Invalid ${field}: expected YYYY-MM-DD`);
  }
  return trimmed;
}

export function escapeLikePattern(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll('%', '\\%')
    .replaceAll('_', '\\_');
}

/** 종료일이 없으면 시작일 하루만 진행 중 → 유효 종료일 = endDate ?? startDate */
export function effectiveEndDate(event: EventRecord): string {
  return event.endDate ?? event.startDate;
}

export function isEventEnded(event: EventRecord, todayKst: string): boolean {
  return todayKst > effectiveEndDate(event);
}

export function isEventOngoing(event: EventRecord, todayKst: string): boolean {
  if (isEventEnded(event, todayKst)) {
    return false;
  }
  return todayKst >= event.startDate;
}

export function matchesEventSearch(
  event: EventRecord,
  search: string,
): boolean {
  const needle = search.trim().toLowerCase();
  if (needle.length === 0) {
    return true;
  }

  return (
    event.titleEn.toLowerCase().includes(needle) ||
    event.titleKo.toLowerCase().includes(needle)
  );
}

export function matchesEventAreaCode(
  event: EventRecord,
  areaCode: string | undefined,
): boolean {
  if (!areaCode || areaCode.trim() === '') {
    return true;
  }
  return event.areaCode === areaCode.trim();
}

/**
 * 기간 필터: 행사 기간과 하루라도 겹치면 포함.
 * from/to 중 한쪽만 있으면 열린 구간으로 본다.
 */
export function matchesEventPeriod(
  event: EventRecord,
  periodFrom: string | undefined,
  periodTo: string | undefined,
): boolean {
  if (!periodFrom && !periodTo) {
    return true;
  }

  const eventEnd = effectiveEndDate(event);
  if (periodFrom && eventEnd < periodFrom) {
    return false;
  }
  if (periodTo && event.startDate > periodTo) {
    return false;
  }
  return true;
}

export function encodeEventCursor(cursor: EventCursor): string {
  return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url');
}

export function decodeEventCursor(raw: string): EventCursor {
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8'),
    ) as { phase?: unknown; startDate?: unknown; id?: unknown };

    if (
      (parsed.phase !== 'ongoing' && parsed.phase !== 'upcoming') ||
      typeof parsed.startDate !== 'string' ||
      typeof parsed.id !== 'string' ||
      parsed.id.length === 0
    ) {
      throw new Error('invalid cursor shape');
    }

    return {
      phase: parsed.phase,
      startDate: parsed.startDate,
      id: parsed.id,
    };
  } catch {
    throw new Error('Invalid event list cursor');
  }
}

/** 시작일 오름차순, 같으면 id 오름차순 */
export function compareEventsByStartDate(
  a: EventRecord,
  b: EventRecord,
): number {
  const byStart = a.startDate.localeCompare(b.startDate);
  if (byStart !== 0) {
    return byStart;
  }
  return a.id.localeCompare(b.id);
}

function isAfterCursorInPhase(
  event: EventRecord,
  cursor: EventCursor,
): boolean {
  const byStart = event.startDate.localeCompare(cursor.startDate);
  if (byStart !== 0) {
    return byStart > 0;
  }
  return event.id.localeCompare(cursor.id) > 0;
}

export function toEventListItem(
  event: EventRecord,
  todayKst: string,
): EventListItem {
  return {
    id: event.id,
    titleEn: event.titleEn,
    regionEn: regionEnFromAreaCode(event.areaCode),
    representativeImageUrl: event.representativeImageUrl,
    startDate: event.startDate,
    endDate: event.endDate,
    isOngoing: isEventOngoing(event, todayKst),
  };
}

export function toEventListResult(
  rows: readonly EventRecord[],
  limit: number,
  todayKst: string,
): EventListResult {
  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : [...rows];
  const last = page.at(-1);

  return {
    items: page.map((event) => toEventListItem(event, todayKst)),
    nextCursor:
      hasMore && last
        ? encodeEventCursor({
            phase: isEventOngoing(last, todayKst) ? 'ongoing' : 'upcoming',
            startDate: last.startDate,
            id: last.id,
          })
        : null,
  };
}

/**
 * 종료 제외 → 검색·시·도·기간 필터 → 진행 중 우선 + 시작일순 → 커서 페이지.
 * `limit + 1`건의 EventRecord를 반환한다.
 */
export function findListableEventPage(
  records: readonly EventRecord[],
  input: ListEventsInput = {},
): readonly EventRecord[] {
  const limit = normalizeEventListLimit(input.limit);
  const todayKst = kstDateString(input.now ?? new Date());
  const cursor = input.cursor ? decodeEventCursor(input.cursor) : undefined;
  const search = input.search?.trim() ?? '';
  const periodFrom = assertDateOnly(input.periodFrom, 'periodFrom');
  const periodTo = assertDateOnly(input.periodTo, 'periodTo');

  if (periodFrom && periodTo && periodFrom > periodTo) {
    throw new Error('Invalid period: periodFrom must be <= periodTo');
  }

  const listable = records
    .filter((event) => !isEventEnded(event, todayKst))
    .filter((event) => matchesEventSearch(event, search))
    .filter((event) => matchesEventAreaCode(event, input.areaCode))
    .filter((event) => matchesEventPeriod(event, periodFrom, periodTo))
    .sort(compareEventsByStartDate);

  const ongoing = listable.filter((event) => isEventOngoing(event, todayKst));
  const upcoming = listable.filter((event) => !isEventOngoing(event, todayKst));

  let sequenced: EventRecord[];

  if (!cursor) {
    sequenced = [...ongoing, ...upcoming];
  } else if (cursor.phase === 'ongoing') {
    const restOngoing = ongoing.filter((event) =>
      isAfterCursorInPhase(event, cursor),
    );
    sequenced = [...restOngoing, ...upcoming];
  } else {
    sequenced = upcoming.filter((event) => isAfterCursorInPhase(event, cursor));
  }

  return sequenced.slice(0, limit + 1);
}

/**
 * 종료되지 않은 공개·번역 행사 목록.
 * 정렬: 진행 중 → 시작일이 가까운 순. 검색·시·도·기간 필터 지원.
 */
export function listEventsFromRecords(
  records: readonly EventRecord[],
  input: ListEventsInput = {},
): EventListResult {
  const limit = normalizeEventListLimit(input.limit);
  const todayKst = kstDateString(input.now ?? new Date());
  return toEventListResult(
    findListableEventPage(records, input),
    limit,
    todayKst,
  );
}
