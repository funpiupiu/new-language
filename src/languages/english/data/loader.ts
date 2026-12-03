import type { EnglishGradedText, EnglishVocabEntry } from '@core/domain/types';
import { ENGLISH_VOCAB_MAP } from './vocab';

export type CefrShardLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const CEFR_SHARD_LEVELS: CefrShardLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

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
  sp?: number;
  bsl?: number;
  tsl?: number;
  vi?: string;
  ex?: [string, string];
  fam?: string[];
}

export interface LexiconMeta {
  generatedAt: string;
  totalWords: number;
  levels: Record<CefrShardLevel, number>;
  ngslCount: number;
  nawlCount: number;
  ngslSpokenCount?: number;
  coverage: {
    ipaUs: number;
    ipaUk: number;
    cmuStress: number;
    meaningVi?: number;
    examples?: number;
  };
  sources: string[];
}

export interface PhrasalVerbParticleMeta {
  id: string;
  logicVi: string;
  count: number;
}

export interface PhrasalVerbRawItem {
  id: string;
  w: string;
  p: string;
  def: string;
  ex: string;
  syn?: string[];
  vi?: string;
  us?: string;
}

export interface PhrasalVerbDataset {
  generatedAt: string;
  total: number;
  particles: PhrasalVerbParticleMeta[];
  items: Array<EnglishVocabEntry & { particle: string }>;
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
let scienceB1B2Cache: EnglishGradedText[] | null = null;
let scienceB1B2InFlight: Promise<EnglishGradedText[]> | null = null;
let phrasalCache: PhrasalVerbDataset | null = null;
let phrasalInFlight: Promise<PhrasalVerbDataset | null> | null = null;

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
      isNgslSpoken: Boolean(raw.sp),
      ngslSpokenRank: raw.sp,
      isBsl: Boolean(raw.bsl),
      isTsl: Boolean(raw.tsl),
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
    ipaUs: raw.us ?? '',
    ipaUk: raw.uk,
    syllables: raw.syl.map(([text, stressed]) => ({ text, stressed: stressed === 1 })),
    partOfSpeech: raw.pos,
    register: raw.nawl ? 'Formal' : 'Neutral',
    meaningVi: raw.vi ?? `${raw.pos} · ${priorityTag}`,
    collocations: [],
    morphemes: [],
    wordFamily: raw.fam ?? [raw.w],
    exampleEn: raw.ex?.[0] ?? '',
    exampleVi: raw.ex?.[1] ?? '',
    isNgsl: Boolean(raw.ngsl),
    ngslRank: raw.ngsl,
    isNawl: Boolean(raw.nawl),
    nawlRank: raw.nawl,
    isNgslSpoken: Boolean(raw.sp),
    ngslSpokenRank: raw.sp,
    isBsl: Boolean(raw.bsl),
    isTsl: Boolean(raw.tsl),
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

  if (id.startsWith('en_pv_')) {
    await loadPhrasalVerbs();
    return resolvedById.get(id) ?? null;
  }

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

export function hydratePhrasalVerb(raw: PhrasalVerbRawItem): EnglishVocabEntry & { particle: string } {
  const parts = raw.w.split(/\s+/);
  const hydrated: EnglishVocabEntry & { particle: string } = {
    id: raw.id,
    levelCode: 'B1–B2',
    word: raw.w,
    ipaUs: raw.us ?? '',
    syllables: parts.map((text, idx) => ({ text, stressed: idx === parts.length - 1 })),
    partOfSpeech: 'Phrasal Verb',
    register: 'Spoken',
    meaningVi: raw.vi ? `${raw.vi} — ${raw.def}` : raw.def,
    collocations: [],
    morphemes: [],
    wordFamily: raw.syn && raw.syn.length > 0 ? [raw.w, ...raw.syn] : [raw.w],
    contrastiveNoteVi: `Nhóm tiểu từ "${raw.p}" — trong tiếng Anh giao tiếp, Phrasal Verb luôn nhấn trọng âm rõ hơn vào tiểu từ "${raw.p}".`,
    exampleEn: raw.ex,
    exampleVi: `Cụm đồng nghĩa tương đương: ${(raw.syn && raw.syn.length > 0 ? raw.syn.join(', ') : raw.def)}.`,
    source: 'lexicon',
    particle: raw.p,
  };
  resolvedById.set(raw.id, hydrated);
  return hydrated;
}

export async function loadPhrasalVerbs(): Promise<PhrasalVerbDataset | null> {
  if (phrasalCache) return phrasalCache;
  if (phrasalInFlight) return phrasalInFlight;

  phrasalInFlight = fetch(dataUrl('phrasal-verbs.json'))
    .then(async (res) => {
      if (!res.ok) return null;
      const raw = (await res.json()) as {
        generatedAt: string;
        total: number;
        particles: PhrasalVerbParticleMeta[];
        items: PhrasalVerbRawItem[];
      };
      const dataset: PhrasalVerbDataset = {
        generatedAt: raw.generatedAt,
        total: raw.total,
        particles: raw.particles,
        items: raw.items.map(hydratePhrasalVerb),
      };
      phrasalCache = dataset;
      return dataset;
    })
    .catch(() => null)
    .finally(() => {
      phrasalInFlight = null;
    });

  return phrasalInFlight;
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

export async function loadScienceReadingsB1B2(): Promise<EnglishGradedText[]> {
  if (scienceB1B2Cache) return scienceB1B2Cache;
  if (scienceB1B2InFlight) return scienceB1B2InFlight;

  scienceB1B2InFlight = fetch(dataUrl('readings-science-b1b2.json'))
    .then(async (res) => {
      if (!res.ok) return [];
      const items = (await res.json()) as EnglishGradedText[];
      scienceB1B2Cache = items;
      return items;
    })
    .catch(() => [])
    .finally(() => {
      scienceB1B2InFlight = null;
    });

  return scienceB1B2InFlight;
}

export interface BorrorRootItem {
  id: string;
  root: string;
  origin: 'Latin' | 'Greek';
  meaningEn: string;
}

export interface KnowledgeIndex {
  generatedAt: string;
  totalArticles: number;
  domains: Array<{ slug: string; labelVi: string; count: number }>;
}

export interface SciqQuizItem {
  id: string;
  cat: string;
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

export interface SciqQuizBank {
  generatedAt: string;
  total: number;
  categories: Record<string, number>;
  items: SciqQuizItem[];
}

let wordRoots500Cache: BorrorRootItem[] | null = null;
let knowledgeIndexCache: KnowledgeIndex | null = null;
const knowledgeDomainCache = new Map<string, EnglishGradedText[]>();
let sciqBankCache: SciqQuizBank | null = null;

export async function loadWordRoots500(): Promise<BorrorRootItem[]> {
  if (wordRoots500Cache) return wordRoots500Cache;
  try {
    const res = await fetch(dataUrl('word-roots-500.json'));
    if (!res.ok) return [];
    const data = (await res.json()) as { items: BorrorRootItem[] };
    wordRoots500Cache = data.items ?? [];
    return wordRoots500Cache;
  } catch {
    return [];
  }
}

export async function loadKnowledgeIndex(): Promise<KnowledgeIndex | null> {
  if (knowledgeIndexCache) return knowledgeIndexCache;
  try {
    const res = await fetch(dataUrl('readings-knowledge-index.json'));
    if (!res.ok) return null;
    knowledgeIndexCache = (await res.json()) as KnowledgeIndex;
    return knowledgeIndexCache;
  } catch {
    return null;
  }
}

export async function loadKnowledgeDomain(slug: string): Promise<EnglishGradedText[]> {
  const cached = knowledgeDomainCache.get(slug);
  if (cached) return cached;
  try {
    const res = await fetch(dataUrl(`readings-domain-${slug}.json`));
    if (!res.ok) return [];
    const items = (await res.json()) as EnglishGradedText[];
    knowledgeDomainCache.set(slug, items);
    return items;
  } catch {
    return [];
  }
}

export async function loadSciqQuizBank(): Promise<SciqQuizBank | null> {
  if (sciqBankCache) return sciqBankCache;
  try {
    const res = await fetch(dataUrl('sciq-quiz-bank.json'));
    if (!res.ok) return null;
    sciqBankCache = (await res.json()) as SciqQuizBank;
    return sciqBankCache;
  } catch {
    return null;
  }
}

let allSearchCache: EnglishVocabEntry[] | null = null;
let allSearchInFlight: Promise<EnglishVocabEntry[]> | null = null;

/**
 * Loads curated entries + all 6 CEFR shards + Phrasal Verbs once and caches
 * a deduplicated array for instant cross-level dictionary lookup (Ctrl+K).
 */
export async function loadAllEnglishLexiconForSearch(): Promise<EnglishVocabEntry[]> {
  if (allSearchCache) return allSearchCache;
  if (allSearchInFlight) return allSearchInFlight;

  allSearchInFlight = (async () => {
    const byKey = new Map<string, EnglishVocabEntry>();
    for (const entry of Object.values(ENGLISH_VOCAB_MAP)) {
      byKey.set(entry.word.toLowerCase(), entry);
    }

    const [shards, phrasal] = await Promise.all([
      Promise.all(CEFR_SHARD_LEVELS.map((lvl) => loadLexiconShard(lvl).catch(() => []))),
      loadPhrasalVerbs().catch(() => null),
    ]);

    for (const list of shards) {
      for (const entry of list) {
        const key = entry.word.toLowerCase();
        if (!byKey.has(key) || byKey.get(key)?.source !== 'curated') {
          byKey.set(key, entry);
        }
      }
    }

    if (phrasal) {
      for (const item of phrasal.items) {
        const key = item.word.toLowerCase();
        if (!byKey.has(key)) {
          byKey.set(key, item);
        }
      }
    }

    allSearchCache = Array.from(byKey.values());
    return allSearchCache;
  })().finally(() => {
    allSearchInFlight = null;
  });

  return allSearchInFlight;
}

/**
 * Ranks English lexicon matches: exact word > prefix word > substring word > Vietnamese meaning.
 */
export function searchEnglishLexicon(
  entries: EnglishVocabEntry[],
  query: string,
  limit = 24
): EnglishVocabEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return entries.filter((e) => e.source === 'curated' || e.isNgsl).slice(0, limit);
  }

  const exact: EnglishVocabEntry[] = [];
  const prefix: EnglishVocabEntry[] = [];
  const wordSub: EnglishVocabEntry[] = [];
  const meaningSub: EnglishVocabEntry[] = [];

  for (const entry of entries) {
    const w = entry.word.toLowerCase();
    if (w === q) {
      exact.push(entry);
    } else if (w.startsWith(q)) {
      prefix.push(entry);
    } else if (w.includes(q)) {
      wordSub.push(entry);
    } else if (entry.meaningVi.toLowerCase().includes(q)) {
      meaningSub.push(entry);
    }
  }

  return [...exact, ...prefix, ...wordSub, ...meaningSub].slice(0, limit);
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
  scienceB1B2Cache = null;
  scienceB1B2InFlight = null;
  phrasalCache = null;
  phrasalInFlight = null;
  wordRoots500Cache = null;
  knowledgeIndexCache = null;
  knowledgeDomainCache.clear();
  sciqBankCache = null;
  allSearchCache = null;
  allSearchInFlight = null;
}
