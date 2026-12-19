export type EventRecord = {
  readonly id: string;
  readonly titleKo: string;
  readonly titleEn: string;
  readonly areaCode: string;
  readonly representativeImageUrl: string | null;
  /** YYYY-MM-DD */
  readonly startDate: string;
  /** YYYY-MM-DD. 없으면 시작일 하루만 진행 중 */
  readonly endDate: string | null;
};

export type PublicNuriTypeValue =
  | 'Type1'
  | 'Type2'
  | 'Type3'
  | 'Type4'
  | 'Unknown';

export type ContentImageRecord = {
  readonly id: string;
  readonly imageUrl: string;
  readonly thumbnailUrl: string | null;
  readonly publicNuriType: PublicNuriTypeValue;
  readonly sortOrder: number;
};

/** DB에서 읽은 상세용 Content. 종료·비공개도 포함될 수 있다. */
export type ContentDetailRecord = {
  readonly id: string;
  readonly category: 'Event' | 'Place';
  readonly titleKo: string;
  readonly titleEn: string | null;
  readonly areaCode: string;
  readonly isPrivate: boolean;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly overviewKo: string | null;
  readonly overviewEn: string | null;
  readonly usageHoursKo: string | null;
  readonly usageHoursEn: string | null;
  readonly feeKo: string | null;
  readonly feeEn: string | null;
  readonly closedDaysKo: string | null;
  readonly closedDaysEn: string | null;
  readonly homepageUrl: string | null;
  readonly address: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly viewCount: number;
  readonly images: readonly ContentImageRecord[];
};

export type ContentDetailImage = {
  readonly id: string;
  readonly imageUrl: string;
  readonly thumbnailUrl: string | null;
  readonly publicNuriType: PublicNuriTypeValue;
  readonly sortOrder: number;
};

export type ContentDetail = {
  readonly id: string;
  readonly category: 'Event' | 'Place';
  readonly titleEn: string | null;
  readonly titleKo: string;
  readonly regionEn: string;
  readonly overviewEn: string | null;
  readonly overviewKo: string | null;
  readonly usageHoursEn: string | null;
  readonly usageHoursKo: string | null;
  readonly feeEn: string | null;
  readonly feeKo: string | null;
  readonly closedDaysEn: string | null;
  readonly closedDaysKo: string | null;
  readonly homepageUrl: string | null;
  readonly address: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly isOngoing: boolean;
  readonly isEnded: boolean;
  readonly isPrivate: boolean;
  readonly viewCount: number;
  readonly images: readonly ContentDetailImage[];
};

export const MAX_CONTENT_DETAIL_IMAGES = 10;

export type EventListItem = {
  readonly id: string;
  readonly titleEn: string;
  readonly regionEn: string;
  readonly representativeImageUrl: string | null;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly isOngoing: boolean;
};

export type EventListResult = {
  readonly items: readonly EventListItem[];
  readonly nextCursor: string | null;
};

export type ListEventsInput = {
  readonly search?: string;
  /** TourAPI 시·도 코드 */
  readonly areaCode?: string;
  /** 기간 필터 시작 YYYY-MM-DD */
  readonly periodFrom?: string;
  /** 기간 필터 종료 YYYY-MM-DD */
  readonly periodTo?: string;
  readonly limit?: number;
  readonly cursor?: string;
  /** 테스트용. 기본값은 현재 시각 */
  readonly now?: Date;
};

export type EventCursor = {
  readonly phase: 'ongoing' | 'upcoming';
  readonly startDate: string;
  readonly id: string;
};

export const DEFAULT_EVENT_LIST_LIMIT = 20;
export const MAX_EVENT_LIST_LIMIT = 50;

export const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
