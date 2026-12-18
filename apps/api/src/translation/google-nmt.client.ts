import type { TranslationClient } from './translation-client.js';

export type GoogleNmtClientOptions = {
  readonly apiKey: string;
  readonly fetchImpl?: typeof fetch;
  readonly endpoint?: string;
};

type TranslateApiResponse = {
  readonly data?: {
    readonly translations?: ReadonlyArray<{
      readonly translatedText?: string;
    }>;
  };
  readonly error?: {
    readonly message?: string;
  };
};

export class GoogleNmtClient implements TranslationClient {
  private readonly apiKey: string;
  private readonly fetchImpl: typeof fetch;
  private readonly endpoint: string;
  private charactersSent = 0;

  constructor(options: GoogleNmtClientOptions) {
    this.apiKey = options.apiKey;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.endpoint =
      options.endpoint ??
      'https://translation.googleapis.com/language/translate/v2';
  }

  get characterCount(): number {
    return this.charactersSent;
  }

  async translateKoreanToEnglish(
    texts: readonly string[],
  ): Promise<string[]> {
    if (texts.length === 0) {
      return [];
    }

    for (const text of texts) {
      this.charactersSent += Array.from(text).length;
    }

    const url = new URL(this.endpoint);
    url.searchParams.set('key', this.apiKey);

    const response = await this.fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: texts,
        source: 'ko',
        target: 'en',
        format: 'text',
      }),
    });

    const body = (await response.json()) as TranslateApiResponse;
    if (!response.ok) {
      throw new Error(
        body.error?.message ??
          `Google Translation API failed with status ${response.status}`,
      );
    }

    const translations = body.data?.translations;
    if (translations == null || translations.length !== texts.length) {
      throw new Error('Google Translation API returned an unexpected payload');
    }

    return translations.map((item, index) => {
      const translated = item.translatedText?.trim() ?? '';
      if (translated.length === 0) {
        throw new Error(`Empty translation at index ${index}`);
      }
      return translated;
    });
  }
}
