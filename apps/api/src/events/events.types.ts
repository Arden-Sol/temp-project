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
