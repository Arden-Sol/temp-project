import { describe, expect, it } from 'vitest';
import { listEventsFromRecords } from '../../../src/events/events-list.query.js';
import type { EventRecord } from '../../../src/events/events.types.js';

/** 고정: 2026-12-15 12:00 KST = 2026-12-15 03:00 UTC */
const NOW = new Date('2026-12-15T03:00:00.000Z');

function event(
  overrides: Partial<EventRecord> & Pick<EventRecord, 'id' | 'startDate'>,
): EventRecord {
  return {
    titleKo: overrides.titleKo ?? `국문-${overrides.id}`,
    titleEn: overrides.titleEn ?? `Event ${overrides.id}`,
    areaCode: overrides.areaCode ?? '1',
    representativeImageUrl:
      overrides.representativeImageUrl === undefined
        ? `https://img.example/${overrides.id}.jpg`
        : overrides.representativeImageUrl,
    endDate: overrides.endDate === undefined ? null : overrides.endDate,
    ...overrides,
  };
}

describe('events list query', () => {
  it('진행 중 행사를 먼저, 그다음 시작일이 가까운 순으로 반환한다', () => {
    const result = listEventsFromRecords(
      [
        event({
          id: 'upcoming-far',
          startDate: '2026-12-25',
          endDate: '2026-12-26',
        }),
        event({
          id: 'ongoing-early',
          startDate: '2026-12-10',
          endDate: '2026-12-20',
        }),
        event({
          id: 'upcoming-near',
          startDate: '2026-12-16',
          endDate: '2026-12-17',
        }),
        event({
          id: 'ongoing-late-start',
          startDate: '2026-12-14',
          endDate: '2026-12-18',
        }),
      ],
      { now: NOW },
    );

    expect(result.items.map((item) => item.id)).toEqual([
      'ongoing-early',
      'ongoing-late-start',
      'upcoming-near',
      'upcoming-far',
    ]);
    expect(result.items[0]?.isOngoing).toBe(true);
    expect(result.items[2]?.isOngoing).toBe(false);
  });

  it('종료된 행사는 목록에 나오지 않는다', () => {
    const result = listEventsFromRecords(
      [
        event({
          id: 'ended',
          startDate: '2026-12-01',
          endDate: '2026-12-14',
        }),
        event({
          id: 'ongoing',
          startDate: '2026-12-15',
          endDate: '2026-12-15',
        }),
      ],
      { now: NOW },
    );

    expect(result.items.map((item) => item.id)).toEqual(['ongoing']);
  });

  it('종료일이 없으면 시작일 하루만 진행 중이다', () => {
    const result = listEventsFromRecords(
      [
        event({ id: 'today-only', startDate: '2026-12-15', endDate: null }),
        event({ id: 'yesterday', startDate: '2026-12-14', endDate: null }),
        event({ id: 'tomorrow', startDate: '2026-12-16', endDate: null }),
      ],
      { now: NOW },
    );

    expect(result.items.map((item) => item.id)).toEqual([
      'today-only',
      'tomorrow',
    ]);
    expect(result.items[0]?.isOngoing).toBe(true);
    expect(result.items[1]?.isOngoing).toBe(false);
  });

  it('목록 카드 필드와 시·도 영문 표기를 반환한다', () => {
    const result = listEventsFromRecords(
      [
        event({
          id: 'busan-fest',
          titleEn: 'Busan Fireworks',
          areaCode: '6',
          startDate: '2026-12-15',
          endDate: '2026-12-16',
          representativeImageUrl: 'https://img.example/fireworks.jpg',
        }),
      ],
      { now: NOW },
    );

    expect(result.items).toEqual([
      {
        id: 'busan-fest',
        titleEn: 'Busan Fireworks',
        regionEn: 'Busan',
        representativeImageUrl: 'https://img.example/fireworks.jpg',
        startDate: '2026-12-15',
        endDate: '2026-12-16',
        isOngoing: true,
      },
    ]);
  });

  it('더 보기로 다음 페이지를 이어 받는다', () => {
    const records = [
      event({ id: 'a', startDate: '2026-12-10', endDate: '2026-12-20' }),
      event({ id: 'b', startDate: '2026-12-11', endDate: '2026-12-20' }),
      event({ id: 'c', startDate: '2026-12-16', endDate: '2026-12-17' }),
    ];

    const first = listEventsFromRecords(records, { now: NOW, limit: 2 });
    expect(first.items.map((item) => item.id)).toEqual(['a', 'b']);
    expect(first.nextCursor).toBeTruthy();

    const second = listEventsFromRecords(records, {
      now: NOW,
      limit: 2,
      cursor: first.nextCursor ?? undefined,
    });
    expect(second.items.map((item) => item.id)).toEqual(['c']);
    expect(second.nextCursor).toBeNull();
  });

  describe('검색', () => {
    const records = [
      event({
        id: 'seoul',
        titleKo: '서울빛축',
        titleEn: 'Seoul Light Festival',
        areaCode: '1',
        startDate: '2026-12-10',
        endDate: '2026-12-20',
      }),
      event({
        id: 'busan',
        titleKo: '부산불꽃축제',
        titleEn: 'Busan Fireworks',
        areaCode: '6',
        startDate: '2026-12-16',
        endDate: '2026-12-17',
      }),
    ];

    it('영문 제목으로 검색한다', () => {
      const result = listEventsFromRecords(records, {
        now: NOW,
        search: 'fireworks',
      });
      expect(result.items.map((item) => item.id)).toEqual(['busan']);
    });

    it('국문 제목으로 검색한다', () => {
      const result = listEventsFromRecords(records, {
        now: NOW,
        search: '빛축',
      });
      expect(result.items.map((item) => item.id)).toEqual(['seoul']);
    });
  });

  describe('필터', () => {
    const records = [
      event({
        id: 'seoul',
        areaCode: '1',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
      event({
        id: 'busan',
        areaCode: '6',
        startDate: '2026-12-20',
        endDate: '2026-12-22',
      }),
      event({
        id: 'jeju',
        areaCode: '39',
        startDate: '2027-01-10',
        endDate: '2027-01-12',
      }),
    ];

    it('시·도(areaCode)로 필터한다', () => {
      const result = listEventsFromRecords(records, {
        now: NOW,
        areaCode: '6',
      });
      expect(result.items.map((item) => item.id)).toEqual(['busan']);
    });

    it('기간과 하루라도 겹치면 포함한다', () => {
      const result = listEventsFromRecords(records, {
        now: NOW,
        periodFrom: '2026-12-21',
        periodTo: '2026-12-25',
      });
      expect(result.items.map((item) => item.id)).toEqual(['seoul', 'busan']);
    });

    it('기간과 겹치지 않으면 제외한다', () => {
      const result = listEventsFromRecords(records, {
        now: NOW,
        periodFrom: '2027-02-01',
        periodTo: '2027-02-28',
      });
      expect(result.items).toEqual([]);
    });
  });
});
