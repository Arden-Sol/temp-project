import { describe, expect, it } from 'vitest';
import {
  sortContentImages,
  toContentDetail,
} from '../../../src/events/events-detail.query.js';
import type { ContentDetailRecord } from '../../../src/events/events.types.js';

const NOW = new Date('2026-12-15T03:00:00.000Z');

function detail(
  overrides: Partial<ContentDetailRecord> & Pick<ContentDetailRecord, 'id'>,
): ContentDetailRecord {
  return {
    category: 'Event',
    titleKo: '국문 제목',
    titleEn: 'English Title',
    areaCode: '1',
    isPrivate: false,
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    overviewKo: null,
    overviewEn: null,
    usageHoursKo: null,
    usageHoursEn: null,
    feeKo: null,
    feeEn: null,
    closedDaysKo: null,
    closedDaysEn: null,
    homepageUrl: null,
    address: null,
    latitude: null,
    longitude: null,
    viewCount: 0,
    images: [],
    ...overrides,
  };
}

describe('toContentDetail', () => {
  it('진행 중 행사 상태를 계산한다', () => {
    const result = toContentDetail(detail({ id: 'ongoing' }), NOW);
    expect(result.isOngoing).toBe(true);
    expect(result.isEnded).toBe(false);
    expect(result.regionEn).toBe('Seoul');
  });

  it('종료된 행사도 상세로 반환하고 isEnded다', () => {
    const result = toContentDetail(
      detail({
        id: 'ended',
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      }),
      NOW,
    );
    expect(result.isEnded).toBe(true);
    expect(result.isOngoing).toBe(false);
  });

  it('비공개 플래그와 빈 선택 필드를 유지한다', () => {
    const result = toContentDetail(
      detail({
        id: 'private',
        isPrivate: true,
        overviewEn: 'Overview',
        overviewKo: '개요',
        feeEn: null,
      }),
      NOW,
    );
    expect(result.isPrivate).toBe(true);
    expect(result.overviewEn).toBe('Overview');
    expect(result.feeEn).toBeNull();
    expect(result.address).toBeNull();
  });

  it('여행지는 기간이 없어도 상세로 반환한다', () => {
    const result = toContentDetail(
      detail({
        id: 'place-1',
        category: 'Place',
        startDate: null,
        endDate: null,
        address: '서울시 중구',
        latitude: 37.5,
        longitude: 127.0,
      }),
      NOW,
    );
    expect(result.category).toBe('Place');
    expect(result.isOngoing).toBe(false);
    expect(result.isEnded).toBe(false);
    expect(result.address).toBe('서울시 중구');
    expect(result.latitude).toBe(37.5);
  });
});

describe('sortContentImages', () => {
  it('sortOrder 오름차순으로 최대 10장만 남긴다', () => {
    const images = Array.from({ length: 12 }, (_, index) => ({
      id: `img-${String(index).padStart(2, '0')}`,
      imageUrl: `https://img.example/${index}.jpg`,
      thumbnailUrl: null,
      publicNuriType: 'Type1' as const,
      sortOrder: 11 - index,
    }));

    const sorted = sortContentImages(images);
    expect(sorted).toHaveLength(10);
    expect(sorted[0]?.sortOrder).toBe(0);
    expect(sorted[0]?.id).toBe('img-11');
    expect(sorted.at(-1)?.sortOrder).toBe(9);
  });
});
