import { describe, expect, it } from 'vitest';
import { parseCsv } from '../../../src/tourapi/csv.js';
import {
  areaCodeFromLegalDong,
  extractHomepage,
  stripHtml,
} from '../../../src/tourapi/festival-import.js';

describe('festival import helpers', () => {
  it('maps legal dong names to TourAPI area codes', () => {
    expect(
      areaCodeFromLegalDong('31', {
        regionName: '울산광역시',
        signguName: '울주군',
      }),
    ).toBe('7');
  });

  it('splits the merged Gwangju-Jeonnam code by district', () => {
    expect(
      areaCodeFromLegalDong('12', {
        regionName: '전남광주통합특별시',
        signguName: '동구',
      }),
    ).toBe('5');
    expect(
      areaCodeFromLegalDong('12', {
        regionName: '전남광주통합특별시',
        signguName: '여수시',
      }),
    ).toBe('38');
  });

  it('parses quoted csv fields', () => {
    const rows = parseCsv('id,title\n"1","a,b"\n');
    expect(rows).toEqual([{ id: '1', title: 'a,b' }]);
  });

  it('extracts a homepage href and strips overview html', () => {
    expect(
      extractHomepage('<a href="https://example.com" target="_blank">site</a>'),
    ).toBe('https://example.com');
    expect(stripHtml('안녕<br>하세요')).toBe('안녕\n하세요');
  });
});
