import { ContentDetailDocument } from '../graphql/content.graphql';
import type { ContentDetailQuery } from '../gql/graphql';
import { graphqlClient } from './graphql';

export type ContentDetail = NonNullable<ContentDetailQuery['content']>;
export type ContentImage = ContentDetail['images'][number];

export async function fetchContent(id: string): Promise<ContentDetail | null> {
  const data = await graphqlClient.request(ContentDetailDocument, { id });
  return data.content ?? null;
}

/**
 * Naver Map link. Docs leave address-vs-coords [미정]; prefer coordinates when both exist.
 */
export function buildNaverMapUrl(content: {
  address: string | null;
  latitude: number | null;
  longitude: number | null;
}): string | null {
  if (content.latitude != null && content.longitude != null) {
    return `https://map.naver.com/v5/?c=${content.longitude},${content.latitude},15,0,0,0,dh`;
  }
  if (content.address && content.address.trim().length > 0) {
    return `https://map.naver.com/v5/search/${encodeURIComponent(content.address.trim())}`;
  }
  return null;
}

/** Prefer English; if it is empty, show the Korean original. */
export function displayInfoText(
  english: string | null | undefined,
  korean: string | null | undefined,
): string | null {
  const translated = english?.trim();
  if (translated) {
    return translated;
  }
  const original = korean?.trim();
  return original || null;
}

export function publicNuriLabel(type: ContentImage['publicNuriType']): string {
  switch (type) {
    case 'Type1':
      return 'KOGL Type 1';
    case 'Type2':
      return 'KOGL Type 2';
    case 'Type3':
      return 'KOGL Type 3';
    case 'Type4':
      return 'KOGL Type 4';
    default:
      return 'KOGL type unknown';
  }
}
