import { describe, expect, it } from 'vitest';
import {
  buildTranslationUpdate,
  countCodePoints,
  countContentTranslationChars,
  isContentEligibleForTranslation,
  koreanTextsToTranslate,
  needsTranslation,
  selectContentsWithinCharBudget,
  type ContentTranslationSource,
} from '../../../src/translation/translate-content.js';

function content(
  overrides: Partial<ContentTranslationSource> &
    Pick<ContentTranslationSource, 'id'>,
): ContentTranslationSource {
  return {
    category: 'Event',
    titleKo: '겨울 축제',
    titleEn: null,
    overviewKo: '개요입니다',
    overviewEn: null,
    usageHoursKo: '10:00~18:00',
    usageHoursEn: null,
    feeKo: '무료',
    feeEn: null,
    closedDaysKo: null,
    closedDaysEn: null,
    startDate: new Date('2026-12-20T00:00:00.000Z'),
    endDate: new Date('2026-12-31T00:00:00.000Z'),
    ...overrides,
  };
}

describe('translate-content helpers', () => {
  it('counts unicode code points', () => {
    expect(countCodePoints('가나다')).toBe(3);
    expect(countCodePoints('A B')).toBe(3);
  });

  it('needs translation when titleEn is missing', () => {
    expect(needsTranslation(content({ id: '1' }))).toBe(true);
    expect(
      needsTranslation(content({ id: '2', titleEn: 'Winter Festival' })),
    ).toBe(false);
  });

  it('skips ended events and keeps places', () => {
    expect(
      isContentEligibleForTranslation(
        content({
          id: 'ended',
          startDate: new Date('2026-01-01T00:00:00.000Z'),
          endDate: new Date('2026-01-02T00:00:00.000Z'),
        }),
        '2026-12-18',
      ),
    ).toBe(false);

    expect(
      isContentEligibleForTranslation(
        content({
          id: 'place',
          category: 'Place',
          startDate: null,
          endDate: null,
        }),
        '2026-12-18',
      ),
    ).toBe(true);
  });

  it('builds korean texts only for non-empty fields', () => {
    const texts = koreanTextsToTranslate(
      content({
        id: '1',
        closedDaysKo: '   ',
        feeKo: null,
      }),
    );
    expect(texts.map((item) => item.field)).toEqual([
      'title',
      'overview',
      'usageHours',
    ]);
  });

  it('maps translated texts onto english columns', () => {
    const source = content({ id: '1', feeKo: null, closedDaysKo: null });
    const update = buildTranslationUpdate(source, [
      'Winter Festival',
      'Overview',
      '10:00-18:00',
    ]);
    expect(update).toEqual({
      titleEn: 'Winter Festival',
      overviewEn: 'Overview',
      usageHoursEn: '10:00-18:00',
    });
  });

  it('stops selecting once the character budget is reached', () => {
    const first = content({
      id: '1',
      titleKo: '가'.repeat(10),
      overviewKo: null,
      usageHoursKo: null,
      feeKo: null,
    });
    const second = content({
      id: '2',
      titleKo: '나'.repeat(10),
      overviewKo: null,
      usageHoursKo: null,
      feeKo: null,
    });
    const plan = selectContentsWithinCharBudget([first, second], 15, '2026-12-18');
    expect(plan.selected.map((item) => item.id)).toEqual(['1']);
    expect(plan.usedChars).toBe(10);
    expect(plan.skippedForBudget).toBe(1);
  });

  it('counts characters for a full content payload', () => {
    const source = content({ id: '1', closedDaysKo: '월요일' });
    expect(countContentTranslationChars(source)).toBe(
      countCodePoints('겨울 축제') +
        countCodePoints('개요입니다') +
        countCodePoints('10:00~18:00') +
        countCodePoints('무료') +
        countCodePoints('월요일'),
    );
  });
});
