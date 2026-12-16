const TOUR_API_BASE = 'https://apis.data.go.kr/B551011/KorService2';

export type TourApiItem = Record<string, string>;

type TourApiBody = {
  items?: '' | { item?: TourApiItem | TourApiItem[] };
  totalCount?: number;
};

type TourApiResponse = {
  response?: {
    header?: { resultCode?: string; resultMsg?: string };
    body?: TourApiBody;
  };
};

export class KorServiceClient {
  private calls = 0;

  constructor(private readonly serviceKey: string) {}

  get callCount(): number {
    return this.calls;
  }

  async detailCommon(contentId: string): Promise<TourApiItem | null> {
    const items = await this.get('detailCommon2', { contentId });
    return items[0] ?? null;
  }

  async detailIntro(
    contentId: string,
    contentTypeId: string,
  ): Promise<TourApiItem | null> {
    const items = await this.get('detailIntro2', { contentId, contentTypeId });
    return items[0] ?? null;
  }

  async detailImages(contentId: string): Promise<TourApiItem[]> {
    return this.get('detailImage2', { contentId, numOfRows: '20' });
  }

  private async get(
    operation: string,
    params: Record<string, string>,
  ): Promise<TourApiItem[]> {
    const url = new URL(`${TOUR_API_BASE}/${operation}`);
    url.searchParams.set('serviceKey', this.serviceKey);
    url.searchParams.set('MobileOS', 'ETC');
    url.searchParams.set('MobileApp', 'Nori');
    url.searchParams.set('_type', 'json');
    url.searchParams.set('numOfRows', params.numOfRows ?? '10');
    url.searchParams.set('pageNo', '1');
    for (const [key, value] of Object.entries(params)) {
      if (key !== 'numOfRows') {
        url.searchParams.set(key, value);
      }
    }

    this.calls += 1;
    const response = await fetch(url);
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`${operation} HTTP ${response.status}`);
    }

    let payload: TourApiResponse;
    try {
      payload = JSON.parse(text) as TourApiResponse;
    } catch {
      throw new Error(`${operation} returned a non-JSON response`);
    }

    const header = payload.response?.header;
    if (header?.resultCode !== '0000') {
      throw new Error(
        `${operation} ${header?.resultCode ?? 'unknown'}: ${header?.resultMsg ?? 'no message'}`,
      );
    }

    const item = payload.response?.body?.items;
    if (!item) {
      return [];
    }
    const row = item.item;
    if (!row) {
      return [];
    }
    return Array.isArray(row) ? row : [row];
  }
}
