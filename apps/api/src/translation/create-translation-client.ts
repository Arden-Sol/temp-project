import { GoogleNmtClient } from './google-nmt.client.js';
import { MyMemoryClient } from './mymemory.client.js';
import type { TranslationClient } from './translation-client.js';

/**
 * 임시: 화면 확인용으로 MyMemory를 쓴다. Google NMT로 되돌릴 때는
 * GOOGLE_TRANSLATE_API_KEY가 있을 때 GoogleNmtClient를 반환하도록 바꾸면 된다.
 */
export function createTranslationClient(options?: {
  readonly googleApiKey?: string;
  readonly myMemoryEmail?: string;
}): TranslationClient {
  void options?.googleApiKey;
  return new MyMemoryClient({
    email: options?.myMemoryEmail,
  });
}

/** Google NMT로 되돌릴 때 쓰는 헬퍼 (현재 미사용). */
export function createGoogleNmtClient(apiKey: string): TranslationClient {
  return new GoogleNmtClient({ apiKey });
}
