import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryEventsRepository } from '../../../src/events/in-memory-events.repository.js';
import { EventsService } from '../../../src/events/events.service.js';
import type {
  ContentDetailRecord,
  EventRecord,
} from '../../../src/events/events.types.js';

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

describe('EventsService listEvents', () => {
  let repository: InMemoryEventsRepository;
  let service: EventsService;

  beforeEach(() => {
    repository = new InMemoryEventsRepository();
    service = new EventsService(repository);
  });

  it('목록 조회: 진행 중 우선, 종료 제외', async () => {
    repository.seed([
      event({
        id: 'ended',
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      }),
      event({
        id: 'upcoming',
        titleEn: 'Winter Market',
        areaCode: '1',
        startDate: '2026-12-20',
        endDate: '2026-12-21',
      }),
      event({
        id: 'ongoing',
        titleEn: 'Seoul Festival',
        areaCode: '1',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
    ]);

    const result = await service.listEvents({ now: NOW });

    expect(result.items.map((item) => item.id)).toEqual([
      'ongoing',
      'upcoming',
    ]);
    expect(result.items[0]).toMatchObject({
      titleEn: 'Seoul Festival',
      regionEn: 'Seoul',
      isOngoing: true,
    });
    expect(result.items[1]?.isOngoing).toBe(false);
  });

  it('검색: 영문·국문 제목을 찾는다', async () => {
    repository.seed([
      event({
        id: '1',
        titleKo: '서울빛축',
        titleEn: 'Seoul Light',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
      event({
        id: '2',
        titleKo: '부산불꽃',
        titleEn: 'Busan Fireworks',
        areaCode: '6',
        startDate: '2026-12-20',
        endDate: '2026-12-21',
      }),
    ]);

    const byEn = await service.listEvents({ now: NOW, search: 'Fireworks' });
    expect(byEn.items.map((item) => item.id)).toEqual(['2']);

    const byKo = await service.listEvents({ now: NOW, search: '빛축' });
    expect(byKo.items.map((item) => item.id)).toEqual(['1']);
  });

  it('필터: 시·도와 기간을 적용한다', async () => {
    repository.seed([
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
    ]);

    const byArea = await service.listEvents({ now: NOW, areaCode: '6' });
    expect(byArea.items.map((item) => item.id)).toEqual(['busan']);

    const byPeriod = await service.listEvents({
      now: NOW,
      periodFrom: '2026-12-21',
      periodTo: '2026-12-25',
    });
    expect(byPeriod.items.map((item) => item.id)).toEqual(['seoul', 'busan']);
  });
});

function contentDetail(
  overrides: Partial<ContentDetailRecord> & Pick<ContentDetailRecord, 'id'>,
): ContentDetailRecord {
  return {
    category: 'Event',
    titleKo: '국문',
    titleEn: 'English',
    areaCode: '1',
    isPrivate: false,
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    overviewKo: '개요',
    overviewEn: 'Overview',
    usageHoursKo: null,
    usageHoursEn: null,
    feeKo: null,
    feeEn: null,
    closedDaysKo: null,
    closedDaysEn: null,
    homepageUrl: 'https://example.com',
    address: '서울시 중구',
    latitude: 37.5665,
    longitude: 126.978,
    viewCount: 0,
    images: [
      {
        id: 'img-1',
        imageUrl: 'https://img.example/1.jpg',
        thumbnailUrl: null,
        publicNuriType: 'Type1',
        sortOrder: 0,
      },
    ],
    ...overrides,
  };
}

describe('EventsService getContent', () => {
  let repository: InMemoryEventsRepository;
  let service: EventsService;

  beforeEach(() => {
    repository = new InMemoryEventsRepository();
    service = new EventsService(repository);
  });

  it('id로 상세를 반환한다', async () => {
    repository.seedDetails([contentDetail({ id: 'evt-1' })]);

    const result = await service.getContent('evt-1', NOW);

    expect(result).toMatchObject({
      id: 'evt-1',
      titleEn: 'English',
      overviewEn: 'Overview',
      homepageUrl: 'https://example.com',
      address: '서울시 중구',
      isOngoing: true,
      isPrivate: false,
    });
    expect(result?.images).toHaveLength(1);
  });

  it('없는 id는 null이다', async () => {
    expect(await service.getContent('missing', NOW)).toBeNull();
  });

  it('빈 id는 BadRequest다', async () => {
    await expect(service.getContent('  ', NOW)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('종료·비공개 콘텐츠도 반환한다', async () => {
    repository.seedDetails([
      contentDetail({
        id: 'ended-private',
        startDate: '2026-01-01',
        endDate: '2026-01-02',
        isPrivate: true,
      }),
    ]);

    const result = await service.getContent('ended-private', NOW);
    expect(result?.isEnded).toBe(true);
    expect(result?.isPrivate).toBe(true);
  });
});

describe('EventsService recordContentView', () => {
  let repository: InMemoryEventsRepository;
  let service: EventsService;

  beforeEach(() => {
    repository = new InMemoryEventsRepository();
    service = new EventsService(repository);
  });

  it('열 때마다 조회수가 1씩 는다', async () => {
    repository.seedDetails([contentDetail({ id: 'evt-1', viewCount: 5 })]);

    expect(await service.recordContentView('evt-1')).toBe(6);
    expect(await service.recordContentView('evt-1')).toBe(7);
    expect((await service.getContent('evt-1', NOW))?.viewCount).toBe(7);
  });

  it('비공개 콘텐츠는 세지 않고 기존 조회수를 돌려준다', async () => {
    repository.seedDetails([
      contentDetail({ id: 'private', isPrivate: true, viewCount: 3 }),
    ]);

    expect(await service.recordContentView('private')).toBe(3);
    expect((await service.getContent('private', NOW))?.viewCount).toBe(3);
  });

  it('없는 id는 null이다', async () => {
    expect(await service.recordContentView('missing')).toBeNull();
  });
});
