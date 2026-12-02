import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CEFR_SHARD_LEVELS,
  getResolvedVocabById,
  hydrateLexiconEntry,
  loadLexiconShard,
  resetLexiconLoaderCache,
  type CefrShardLevel,
  type LexiconMeta,
  type LexiconShardRawEntry,
} from '@langs/english/data/loader';
import rawMeta from '../public/data/en/lexicon-meta.json';
import rawA2 from '../public/data/en/lexicon-a2.json';
import rawB1 from '../public/data/en/lexicon-b1.json';
import rawB2 from '../public/data/en/lexicon-b2.json';
import rawC1 from '../public/data/en/lexicon-c1.json';

const SHARDS: Record<CefrShardLevel, LexiconShardRawEntry[]> = {
  A2: rawA2 as LexiconShardRawEntry[],
  B1: rawB1 as LexiconShardRawEntry[],
  B2: rawB2 as LexiconShardRawEntry[],
  C1: rawC1 as LexiconShardRawEntry[],
};

describe('English CEFR A2-C1 Lexicon Shards & Lazy Loader', () => {
  beforeEach(() => {
    resetLexiconLoaderCache();
    vi.restoreAllMocks();
  });

  it('ships valid, deduplicated JSON shards covering >6,500 A2-C1 headwords with >90% IPA coverage', () => {
    const meta = rawMeta as LexiconMeta;
    expect(meta.totalWords).toBeGreaterThanOrEqual(6500);
    expect(meta.coverage.ipaUs / meta.totalWords).toBeGreaterThan(0.9);
    expect(meta.coverage.cmuStress / meta.totalWords).toBeGreaterThan(0.9);

    const seenIds = new Set<string>();
    let counted = 0;

    for (const level of CEFR_SHARD_LEVELS) {
      const entries = SHARDS[level];
      expect(entries.length).toBe(meta.levels[level]);

      for (const entry of entries) {
        expect(entry.id.startsWith('en_lex_')).toBe(true);
        expect(seenIds.has(entry.id)).toBe(false);
        seenIds.add(entry.id);
        expect(entry.lvl).toBe(level);
        expect(entry.syl.length).toBeGreaterThan(0);
        counted++;
      }
    }

    expect(counted).toBe(meta.totalWords);
  });

  it('prioritizes hand-curated entries over raw lexicon entries on word overlap', () => {
    const rawOverlap: LexiconShardRawEntry = {
      id: 'en_lex_lucid',
      w: 'lucid',
      lvl: 'C1',
      pos: 'Adjective',
      us: '/ˈlusɪd/',
      uk: '/ˈluːsɪd/',
      syl: [
        ['lu', 1],
        ['cid', 0],
      ],
    };

    const hydrated = hydrateLexiconEntry(rawOverlap);
    expect(hydrated.source).toBe('curated');
    expect(hydrated.id).toBe('en_lucid');
    expect(hydrated.collocations.length).toBeGreaterThan(0);
    expect(getResolvedVocabById('en_lex_lucid')?.id).toBe('en_lucid');
  });

  it('hydrates standard CEFR lexicon entries and caches shards across repeated loads', async () => {
    const sampleShard: LexiconShardRawEntry[] = [
      {
        id: 'en_lex_abandon',
        w: 'abandon',
        lvl: 'B1',
        pos: 'Verb',
        us: '/əˈbændən/',
        uk: '/əˈbændən/',
        syl: [
          ['a', 0],
          ['ban', 1],
          ['don', 0],
        ],
        ngsl: 1450,
        fam: ['abandon', 'abandoned', 'abandoning'],
      },
    ];

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleShard,
    });
    vi.stubGlobal('fetch', fetchMock);

    const first = await loadLexiconShard('B1');
    const second = await loadLexiconShard('B1');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
    expect(first[0].word).toBe('abandon');
    expect(first[0].isNgsl).toBe(true);
    expect(first[0].ngslRank).toBe(1450);
    expect(first[0].syllables.find((s) => s.stressed)?.text).toBe('ban');
    expect(getResolvedVocabById('en_lex_abandon')?.word).toBe('abandon');
  });
});
