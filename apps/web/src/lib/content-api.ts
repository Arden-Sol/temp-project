import {
  ContentDetailDocument,
  RecordContentViewDocument,
} from '../graphql/content.graphql';
import type { ContentDetailQuery } from '../gql/graphql';
import { graphqlClient } from './graphql';

export type ContentDetail = NonNullable<ContentDetailQuery['content']>;
export type ContentImage = ContentDetail['images'][number];

export async function fetchContent(id: string): Promise<ContentDetail | null> {
  const data = await graphqlClient.request(ContentDetailDocument, { id });
  return data.content ?? null;
}

export async function recordContentView(id: string): Promise<number | null> {
  const data = await graphqlClient.request(RecordContentViewDocument, { id });
  return data.recordContentView ?? null;
}

export function formatViewCount(count: number): string {
  return `Views ${count.toLocaleString('en-US')}`;
}

/**
 * Google Maps link. Coordinates first, then address.
 */
export function buildGoogleMapUrl(content: {
  address: string | null;
  latitude: number | null;
  longitude: number | null;
}): string | null {
  if (content.latitude != null && content.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${content.latitude},${content.longitude}`;
  }
  if (content.address && content.address.trim().length > 0) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.address.trim())}`;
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
