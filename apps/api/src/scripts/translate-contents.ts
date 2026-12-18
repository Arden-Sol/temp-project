import { db } from '#prisma/db.js';
import {
  GOOGLE_NMT_FREE_MONTHLY_CHARS,
  createTranslationClient,
  selectContentsWithinCharBudget,
} from '../translation/index.js';
import {
  toContentTranslationSource,
  translateAndSaveContent,
} from '../translation/translate-and-save.js';

function argumentValue(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  const value = index >= 0 ? process.argv[index + 1] : undefined;
  return value;
}

function parseMaxChars(): number {
  const raw = argumentValue('--max-chars');
  if (raw == null) {
    return GOOGLE_NMT_FREE_MONTHLY_CHARS;
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid --max-chars: ${raw}`);
  }
  return Math.floor(value);
}

async function main(): Promise<void> {
  const mode = argumentValue('--mode') ?? 'full';
  if (mode !== 'full') {
    throw new Error(`Unsupported --mode ${mode}. Use full.`);
  }

  const maxChars = parseMaxChars();
  const rows = await db.orm.public.Content.all();
  const contents = rows.map(toContentTranslationSource);
  const plan = selectContentsWithinCharBudget(contents, maxChars);

  console.log(
    [
      `mode=${mode}`,
      `provider=mymemory`,
      `candidates=${contents.length}`,
      `selected=${plan.selected.length}`,
      `chars=${plan.usedChars}/${maxChars}`,
      `alreadyTranslated=${plan.alreadyTranslated}`,
      `skippedEndedOrIneligible=${plan.skippedEndedOrIneligible}`,
      `skippedForBudget=${plan.skippedForBudget}`,
    ].join(' '),
  );

  if (plan.selected.length === 0) {
    console.log('Nothing to translate in this run.');
    return;
  }

  const client = createTranslationClient();
  const failures: string[] = [];

  for (const content of plan.selected) {
    try {
      await translateAndSaveContent(db, client, content);
      console.log(`Translated ${content.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      failures.push(`${content.id}: ${message}`);
      console.error(`Translate failed for ${content.id}: ${message}`);
    }
  }

  console.log(
    `Done. translated=${plan.selected.length - failures.length} failed=${failures.length} apiChars=${client.characterCount}`,
  );
  if (plan.skippedForBudget > 0) {
    console.log(
      `${plan.skippedForBudget} item(s) left for a later day within the free character budget.`,
    );
  }
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

try {
  await main();
} finally {
  await db.close();
}
