import type { TranslationClient } from './translation-client.js';

export type MyMemoryClientOptions = {
  readonly fetchImpl?: typeof fetch;
  readonly endpoint?: string;
  /** 선택. 넣으면 MyMemory 일일 한도가 조금 늘어난다. */
  readonly email?: string;
};

type MyMemoryResponse = {
  readonly responseData?: {
    readonly translatedText?: string;
  };
  readonly responseStatus?: number | string;
  readonly responseDetails?: string;
  readonly quotaFinished?: boolean;
};

/** MyMemory는 요청당 약 500바이트 제한이 있어 긴 문장은 나눠 보낸다. */
const MAX_QUERY_BYTES = 450;

export class MyMemoryClient implements TranslationClient {
  private readonly fetchImpl: typeof fetch;
  private readonly endpoint: string;
  private readonly email: string | undefined;
  private charactersSent = 0;

  constructor(options: MyMemoryClientOptions = {}) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.endpoint =
      options.endpoint ?? 'https://api.mymemory.translated.net/get';
    this.email = options.email?.trim() || undefined;
  }

  get characterCount(): number {
    return this.charactersSent;
  }

  async translateKoreanToEnglish(
    texts: readonly string[],
  ): Promise<string[]> {
    const results: string[] = [];
    for (const text of texts) {
      this.charactersSent += Array.from(text).length;
      results.push(await this.translateOne(text));
    }
    return results;
  }

  private async translateOne(text: string): Promise<string> {
    const chunks = splitByUtf8Bytes(text, MAX_QUERY_BYTES);
    const translatedChunks: string[] = [];
    for (const chunk of chunks) {
      translatedChunks.push(await this.translateChunk(chunk));
    }
    const translated = translatedChunks.join('').trim();
    if (translated.length === 0) {
      throw new Error('MyMemory returned an empty translation');
    }
    return translated;
  }

  private async translateChunk(text: string): Promise<string> {
    const url = new URL(this.endpoint);
    url.searchParams.set('q', text);
    url.searchParams.set('langpair', 'ko|en');
    if (this.email) {
      url.searchParams.set('de', this.email);
    }

    const response = await this.fetchImpl(url);
    const body = (await response.json()) as MyMemoryResponse;
    const status = Number(body.responseStatus ?? response.status);
    if (!response.ok || status !== 200) {
      throw new Error(
        body.responseDetails ??
          `MyMemory translation failed with status ${status}`,
      );
    }
    if (body.quotaFinished) {
      throw new Error('MyMemory daily quota finished');
    }

    const translated = body.responseData?.translatedText?.trim() ?? '';
    if (translated.length === 0) {
      throw new Error('MyMemory returned an empty translation');
    }
    // MYMEMORY 안내 문구가 붙는 경우가 있어 제거한다.
    return translated.replace(/^MYMEMORY WARNING:.*$/im, '').trim() || translated;
  }
}

function splitByUtf8Bytes(text: string, maxBytes: number): string[] {
  const encoder = new TextEncoder();
  if (encoder.encode(text).byteLength <= maxBytes) {
    return [text];
  }

  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const char of text) {
    const charBytes = encoder.encode(char).byteLength;
    if (currentBytes + charBytes > maxBytes && current.length > 0) {
      chunks.push(current);
      current = char;
      currentBytes = charBytes;
      continue;
    }
    current += char;
    currentBytes += charBytes;
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
}
