import { describe, expect, it, vi } from 'vitest';
import { GoogleNmtClient } from '../../../src/translation/google-nmt.client.js';

describe('GoogleNmtClient', () => {
  it('posts korean texts and returns english translations', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({
        data: {
          translations: [
            { translatedText: 'Winter Festival' },
            { translatedText: 'Free' },
          ],
        },
      }),
    );

    const client = new GoogleNmtClient({
      apiKey: 'test-key',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    await expect(
      client.translateKoreanToEnglish(['겨울 축제', '무료']),
    ).resolves.toEqual(['Winter Festival', 'Free']);

    expect(client.characterCount).toBe(Array.from('겨울 축제무료').length);
    expect(fetchImpl).toHaveBeenCalledOnce();
    const call = fetchImpl.mock.calls[0] as unknown as [
      RequestInfo | URL,
      RequestInit?,
    ];
    expect(JSON.parse(String(call[1]?.body))).toEqual({
      q: ['겨울 축제', '무료'],
      source: 'ko',
      target: 'en',
      format: 'text',
    });
  });

  it('throws when the api returns an error payload', async () => {
    const client = new GoogleNmtClient({
      apiKey: 'test-key',
      fetchImpl: (async () =>
        Response.json(
          { error: { message: 'API key not valid' } },
          { status: 400 },
        )) as unknown as typeof fetch,
    });

    await expect(client.translateKoreanToEnglish(['안녕'])).rejects.toThrow(
      'API key not valid',
    );
  });
});
