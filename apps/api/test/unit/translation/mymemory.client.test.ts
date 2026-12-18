import { describe, expect, it, vi } from 'vitest';
import { MyMemoryClient } from '../../../src/translation/mymemory.client.js';

describe('MyMemoryClient', () => {
  it('translates each text through MyMemory', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      const q = url.searchParams.get('q') ?? '';
      return Response.json({
        responseData: { translatedText: `EN:${q}` },
        responseStatus: 200,
      });
    });

    const client = new MyMemoryClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    await expect(
      client.translateKoreanToEnglish(['겨울 축제', '무료']),
    ).resolves.toEqual(['EN:겨울 축제', 'EN:무료']);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('throws when quota is finished', async () => {
    const client = new MyMemoryClient({
      fetchImpl: (async () =>
        Response.json({
          responseData: { translatedText: 'x' },
          responseStatus: 200,
          quotaFinished: true,
        })) as unknown as typeof fetch,
    });

    await expect(client.translateKoreanToEnglish(['안녕'])).rejects.toThrow(
      'MyMemory daily quota finished',
    );
  });
});
