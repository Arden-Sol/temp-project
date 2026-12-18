export type TranslationClient = {
  readonly characterCount: number;
  translateKoreanToEnglish(texts: readonly string[]): Promise<string[]>;
};
