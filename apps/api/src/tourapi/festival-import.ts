import type { PublicNuriTypeValue } from '../events/events.types.js';

const LEGAL_DONG_NAME_TO_AREA_CODE: Readonly<Record<string, string>> = {
  서울특별시: '1',
  인천광역시: '2',
  대전광역시: '3',
  대구광역시: '4',
  광주광역시: '5',
  부산광역시: '6',
  울산광역시: '7',
  세종특별자치시: '8',
  경기도: '31',
  강원도: '32',
  강원특별자치도: '32',
  충청북도: '33',
  충청남도: '34',
  경상북도: '35',
  경상남도: '36',
  전라북도: '37',
  전북특별자치도: '37',
  전라남도: '38',
  제주특별자치도: '39',
};

/** 법정동 12(전남광주통합특별시) 안의 광주 자치구. 나머지는 전남. */
const GWANGJU_DISTRICTS = new Set(['동구', '서구', '남구', '북구', '광산구']);

const PUBLIC_NURI_TYPES = new Set<PublicNuriTypeValue>([
  'Type1',
  'Type2',
  'Type3',
  'Type4',
  'Unknown',
]);

export type RegionName = {
  readonly regionName: string;
  readonly signguName: string;
};

export function areaCodeFromLegalDong(
  legalDongCode: string,
  region: RegionName,
): string {
  if (legalDongCode === '12') {
    return GWANGJU_DISTRICTS.has(region.signguName) ? '5' : '38';
  }

  const areaCode = LEGAL_DONG_NAME_TO_AREA_CODE[region.regionName];
  if (!areaCode) {
    throw new Error(
      `No area code for legal dong ${legalDongCode} (${region.regionName})`,
    );
  }
  return areaCode;
}

export function parseTourDate(value: string): Date {
  if (!/^\d{8}$/.test(value)) {
    throw new Error(`Invalid TourAPI date: ${value}`);
  }
  return new Date(
    `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T00:00:00.000Z`,
  );
}

export function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

export function stripHtml(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .trim();
}

export function extractHomepage(value: string | undefined): string | null {
  const raw = value?.trim() ?? '';
  if (raw.length === 0) {
    return null;
  }
  const href = /href="([^"]+)"/i.exec(raw);
  if (href?.[1]) {
    return href[1];
  }
  return emptyToNull(stripHtml(raw));
}

export function toPublicNuriType(value: string | undefined): PublicNuriTypeValue {
  const trimmed = value?.trim() ?? '';
  if (PUBLIC_NURI_TYPES.has(trimmed as PublicNuriTypeValue)) {
    return trimmed as PublicNuriTypeValue;
  }
  return 'Unknown';
}

export function joinAddress(addr1: string, addr2: string): string | null {
  const parts = [addr1.trim(), addr2.trim()].filter((part) => part.length > 0);
  return parts.length > 0 ? parts.join(' ') : null;
}

export function parseCoordinate(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}
