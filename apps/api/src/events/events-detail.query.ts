import { regionEnFromAreaCode } from './area-codes.js';
import {
  isEventEnded,
  isEventOngoing,
  kstDateString,
} from './events-list.query.js';
import type {
  ContentDetail,
  ContentDetailImage,
  ContentDetailRecord,
  ContentImageRecord,
  EventRecord,
} from './events.types.js';
import { MAX_CONTENT_DETAIL_IMAGES } from './events.types.js';

function asEventRecordForDates(
  record: ContentDetailRecord,
): EventRecord | null {
  if (record.startDate == null) {
    return null;
  }
  return {
    id: record.id,
    titleKo: record.titleKo,
    titleEn: record.titleEn ?? '',
    areaCode: record.areaCode,
    representativeImageUrl: null,
    startDate: record.startDate,
    endDate: record.endDate,
  };
}

export function sortContentImages(
  images: readonly ContentImageRecord[],
): ContentDetailImage[] {
  return [...images]
    .sort((a, b) => {
      const byOrder = a.sortOrder - b.sortOrder;
      if (byOrder !== 0) {
        return byOrder;
      }
      return a.id.localeCompare(b.id);
    })
    .slice(0, MAX_CONTENT_DETAIL_IMAGES)
    .map((image) => ({
      id: image.id,
      imageUrl: image.imageUrl,
      thumbnailUrl: image.thumbnailUrl,
      publicNuriType: image.publicNuriType,
      sortOrder: image.sortOrder,
    }));
}

/**
 * 상세 화면용 DTO. 없는 값은 null로 두고 임의로 채우지 않는다.
 * 종료된 행사·비공개도 반환한다(화면에서 안내).
 */
export function toContentDetail(
  record: ContentDetailRecord,
  now: Date = new Date(),
): ContentDetail {
  const todayKst = kstDateString(now);
  const eventDates = asEventRecordForDates(record);
  const isEnded = eventDates ? isEventEnded(eventDates, todayKst) : false;
  const isOngoing = eventDates ? isEventOngoing(eventDates, todayKst) : false;

  return {
    id: record.id,
    category: record.category,
    titleEn: record.titleEn,
    titleKo: record.titleKo,
    regionEn: regionEnFromAreaCode(record.areaCode),
    overviewEn: record.overviewEn,
    overviewKo: record.overviewKo,
    usageHoursEn: record.usageHoursEn,
    usageHoursKo: record.usageHoursKo,
    feeEn: record.feeEn,
    feeKo: record.feeKo,
    closedDaysEn: record.closedDaysEn,
    closedDaysKo: record.closedDaysKo,
    homepageUrl: record.homepageUrl,
    address: record.address,
    latitude: record.latitude,
    longitude: record.longitude,
    startDate: record.startDate,
    endDate: record.endDate,
    isOngoing,
    isEnded,
    isPrivate: record.isPrivate,
    viewCount: record.viewCount,
    images: sortContentImages(record.images),
  };
}
