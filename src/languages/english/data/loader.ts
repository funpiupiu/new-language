import type { EnglishGradedText, EnglishVocabEntry } from '@core/domain/types';
import { ENGLISH_VOCAB_MAP } from './vocab';

export type CefrShardLevel = 'A2' | 'B1' | 'B2' | 'C1';

export const CEFR_SHARD_LEVELS: CefrShardLevel[] = ['A2', 'B1', 'B2', 'C1'];

export interface LexiconShardRawEntry {
  id: string;
  w: string;
  lvl: CefrShardLevel;
  pos: string;
  us?: string;
  uk?: string;
  syl: Array<[string, 0 | 1]>;
  ngsl?: number;
  nawl?: number;
  fam?: string[];
}

export interface LexiconMeta {
  generatedAt: string;
  totalWords: number;
  levels: Record<CefrShardLevel, number>;
  ngslCount: number;
  nawlCount: number;
  coverage: {
    ipaUs: number;
    ipaUk: number;
    cmuStress: number;
  };
  sources: string[];
}

const curatedByWord = new Map<string, EnglishVocabEntry>();
for (const entry of Object.values(ENGLISH_VOCAB_MAP)) {
  curatedByWord.set(entry.word.toLowerCase(), entry);
}

const shardCache = new Map<CefrShardLevel, EnglishVocabEntry[]>();
const shardInFlight = new Map<CefrShardLevel, Promise<EnglishVocabEntry[]>>();
const resolvedById = new Map<string, EnglishVocabEntry>();
let metaCache: LexiconMeta | null = null;
let metaInFlight: Promise<LexiconMeta | null> | null = null;
let scienceReadingsCache: EnglishGradedText[] | null = null;
let scienceReadingsInFlight: Promise<EnglishGradedText[]> | null = null;

function dataUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}data/en/${relativePath}`;
}

export function hydrateLexiconEntry(raw: LexiconShardRawEntry): EnglishVocabEntry {
  const curated = curatedByWord.get(raw.w.toLowerCase());
  if (curated) {
    const merged: EnglishVocabEntry = {
      ...curated,
      ipaUk: curated.ipaUk ?? raw.uk,
      isNgsl: Boolean(raw.ngsl),
      ngslRank: raw.ngsl,
      isNawl: Boolean(raw.nawl),
      nawlRank: raw.nawl,
      source: 'curated',
    };
    // Index under both the lexicon ID and the curated ID for seamless lookup
    resolvedById.set(raw.id, merged);
    resolvedById.set(curated.id, merged);
    return merged;
  }

  const priorityTag = raw.ngsl
    ? `NGSL #${raw.ngsl} (Từ lõi tần suất cao)`
    : raw.nawl
      ? `NAWL #${raw.nawl} (Từ học thuật)`
      : `Từ vựng chuẩn CEFR ${raw.lvl}`;

  const hydrated: EnglishVocabEntry = {
    id: raw.id,
    levelCode: raw.lvl,
    word: raw.w,
    ipaUs: raw.us ?? `/${raw.w}/`,
    ipaUk: raw.uk,
    syllables: raw.syl.map(([text, stressed]) => ({ text, stressed: stressed === 1 })),
    partOfSpeech: raw.pos,
    register: raw.nawl ? 'Formal' : 'Neutral',
    meaningVi: `${raw.pos} · ${priorityTag} (Đang chờ biên soạn nghĩa Việt sâu ở Phase 1)`,
    collocations: [],
    morphemes: [],
    wordFamily: raw.fam ?? [raw.w],
    exampleEn: '',
    exampleVi: '',
    isNgsl: Boolean(raw.ngsl),
    ngslRank: raw.ngsl,
    isNawl: Boolean(raw.nawl),
    nawlRank: raw.nawl,
    source: 'lexicon',
  };

  resolvedById.set(raw.id, hydrated);
  return hydrated;
}

export async function loadLexiconMeta(): Promise<LexiconMeta | null> {
  if (metaCache) return metaCache;
  if (metaInFlight) return metaInFlight;

  metaInFlight = fetch(dataUrl('lexicon-meta.json'))
    .then(async (res) => {
      if (!res.ok) return null;
      const json = (await res.json()) as LexiconMeta;
      metaCache = json;
      return json;
    })
    .catch(() => null)
    .finally(() => {
      metaInFlight = null;
    });

  return metaInFlight;
}

export async function loadLexiconShard(level: CefrShardLevel): Promise<EnglishVocabEntry[]> {
  const cached = shardCache.get(level);
  if (cached) return cached;

  const pending = shardInFlight.get(level);
  if (pending) return pending;

  const promise = fetch(dataUrl(`lexicon-${level.toLowerCase()}.json`))
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load lexicon shard ${level}: HTTP ${res.status}`);
      }
      const rawList = (await res.json()) as LexiconShardRawEntry[];
      const hydrated = rawList.map(hydrateLexiconEntry);
      shardCache.set(level, hydrated);
      return hydrated;
    })
    .finally(() => {
      shardInFlight.delete(level);
    });

  shardInFlight.set(level, promise);
  return promise;
}

/**
 * Synchronous lookup checking hand-curated entries first, then any loaded CEFR shards.
 */
export function getResolvedVocabById(id: string): EnglishVocabEntry | null {
  const fromCache = resolvedById.get(id);
  if (fromCache) return fromCache;
  const curated = ENGLISH_VOCAB_MAP[id];
  if (curated) return { ...curated, source: 'curated' };
  return null;
}

/**
 * Async lookup that lazily loads CEFR shards if an `en_lex_*` ID is not yet in memory.
 */
export async function resolveVocabByIdAsync(id: string): Promise<EnglishVocabEntry | null> {
  const immediate = getResolvedVocabById(id);
  if (immediate) return immediate;
  if (!id.startsWith('en_lex_')) return null;

  for (const level of CEFR_SHARD_LEVELS) {
    if (shardCache.has(level)) continue;
    try {
      await loadLexiconShard(level);
      const found = resolvedById.get(id);
      if (found) return found;
    } catch {
      // Continue trying remaining shards
    }
  }
  return null;
}

export function isShardLoaded(level: CefrShardLevel): boolean {
  return shardCache.has(level);
}

export async function loadScienceReadingsA2B1(): Promise<EnglishGradedText[]> {
  if (scienceReadingsCache) return scienceReadingsCache;
  if (scienceReadingsInFlight) return scienceReadingsInFlight;

  scienceReadingsInFlight = fetch(dataUrl('readings-science-a2b1.json'))
    .then(async (res) => {
      if (!res.ok) return [];
      const items = (await res.json()) as EnglishGradedText[];
      scienceReadingsCache = items;
      return items;
    })
    .catch(() => [])
    .finally(() => {
      scienceReadingsInFlight = null;
    });

  return scienceReadingsInFlight;
}

/**
 * Test helper to clear in-memory caches between test runs.
 */
export function resetLexiconLoaderCache(): void {
  shardCache.clear();
  shardInFlight.clear();
  resolvedById.clear();
  metaCache = null;
  metaInFlight = null;
  scienceReadingsCache = null;
  scienceReadingsInFlight = null;
}
