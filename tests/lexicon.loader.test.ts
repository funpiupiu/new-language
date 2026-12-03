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
import rawA1 from '../public/data/en/lexicon-a1.json';
import rawA2 from '../public/data/en/lexicon-a2.json';
import rawB1 from '../public/data/en/lexicon-b1.json';
import rawB2 from '../public/data/en/lexicon-b2.json';
import rawC1 from '../public/data/en/lexicon-c1.json';
import rawC2 from '../public/data/en/lexicon-c2.json';
import rawScienceReadings from '../public/data/en/readings-science-a2b1.json';
import rawScienceB1B2 from '../public/data/en/readings-science-b1b2.json';
import rawPhrasalVerbs from '../public/data/en/phrasal-verbs.json';
import rawRoots500 from '../public/data/en/word-roots-500.json';
import rawKnowledgeIndex from '../public/data/en/readings-knowledge-index.json';
import rawSciqBank from '../public/data/en/sciq-quiz-bank.json';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_LECTURE_NOTES } from '@langs/english/data/lessonLectures';
import { ENGLISH_VOCAB_MAP } from '@langs/english/data/vocab';
import { ENGLISH_CHECKPOINT_EXAMS } from '@langs/english/data/checkpointExam';
import {
  ENGLISH_CONNECTED_SPEECH,
  ENGLISH_MINIMAL_PAIRS,
  ENGLISH_ROOT_FAMILIES,
} from '@langs/english/data/foundations';
import type { EnglishGradedText } from '@core/domain/types';

const SHARDS: Record<CefrShardLevel, LexiconShardRawEntry[]> = {
  A1: rawA1 as LexiconShardRawEntry[],
  A2: rawA2 as LexiconShardRawEntry[],
  B1: rawB1 as LexiconShardRawEntry[],
  B2: rawB2 as LexiconShardRawEntry[],
  C1: rawC1 as LexiconShardRawEntry[],
  C2: rawC2 as LexiconShardRawEntry[],
};

describe('English CEFR A2-C1 Lexicon Shards & Lazy Loader', () => {
  beforeEach(() => {
    resetLexiconLoaderCache();
    vi.restoreAllMocks();
  });

  it('ships valid, deduplicated JSON shards covering >7,500 A1-C1 headwords with >90% IPA and >50% Vietnamese meaning coverage', () => {
    const meta = rawMeta as LexiconMeta;
    expect(meta.totalWords).toBeGreaterThanOrEqual(7500);
    expect(meta.levels.A1).toBeGreaterThanOrEqual(900);
    expect(meta.coverage.ipaUs / meta.totalWords).toBeGreaterThan(0.9);
    expect(meta.coverage.cmuStress / meta.totalWords).toBeGreaterThan(0.9);
    expect((meta.coverage.meaningVi ?? 0) / meta.totalWords).toBeGreaterThan(0.5);

    const a1Words = new Set(SHARDS.A1.map((e) => e.w.toLowerCase()));
    expect(a1Words.has('water')).toBe(true);
    expect(a1Words.has('sleep')).toBe(true);
    expect(a1Words.has('brain')).toBe(true);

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

  it('validates all 30 compiled A2-B2 science readings, 12 English lessons, and 3 Checkpoint Exams with zero broken links', () => {
    const allLexIds = new Set<string>();
    for (const level of CEFR_SHARD_LEVELS) {
      for (const entry of SHARDS[level]) allLexIds.add(entry.id);
    }

    const sciReadings = [
      ...(rawScienceReadings as EnglishGradedText[]),
      ...(rawScienceB1B2 as EnglishGradedText[]),
    ];
    expect(sciReadings.length).toBe(30);
    const readingIds = new Set<string>();
    for (const r of sciReadings) {
      expect(readingIds.has(r.id)).toBe(false);
      readingIds.add(r.id);
      expect(r.paragraphs.length).toBeGreaterThanOrEqual(3);
      expect(r.comprehension?.length ?? 0).toBeGreaterThanOrEqual(1);
      for (const q of r.comprehension ?? []) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
      for (const p of r.paragraphs) {
        for (const seg of p.segments) {
          if (seg.vocabId) {
            expect(allLexIds.has(seg.vocabId) || Boolean(ENGLISH_VOCAB_MAP[seg.vocabId])).toBe(true);
          }
        }
      }
    }

    expect(ENGLISH_LESSONS.length).toBe(12);
    const lessonIds = new Set<string>();
    for (const lesson of ENGLISH_LESSONS) {
      expect(lessonIds.has(lesson.id)).toBe(false);
      lessonIds.add(lesson.id);
      const lecture = ENGLISH_LECTURE_NOTES[lesson.id];
      expect(Boolean(lecture)).toBe(true);
      expect(lecture.vietnameseMistakes.length).toBeGreaterThanOrEqual(2);
      expect(lecture.sentenceFrames.length).toBeGreaterThanOrEqual(3);
      for (const vid of lesson.vocabIds) {
        expect(Boolean(ENGLISH_VOCAB_MAP[vid])).toBe(true);
      }
      for (const q of lesson.quiz) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }

    expect(ENGLISH_CHECKPOINT_EXAMS.length).toBe(3);
    for (const exam of ENGLISH_CHECKPOINT_EXAMS) {
      const qs = [...exam.listening.questions, ...exam.reading.questions, ...exam.useOfEnglish.questions];
      expect(qs.length).toBeGreaterThanOrEqual(10);
      for (const q of qs) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        if (q.relatedVocabId) {
          expect(Boolean(ENGLISH_VOCAB_MAP[q.relatedVocabId])).toBe(true);
        }
      }
    }
  });

  it('validates 1,500+ Phrasal Verbs, 500 Borror Roots, 80+ Knowledge Articles, and 700+ SciQ Questions', () => {
    expect(rawPhrasalVerbs.total).toBeGreaterThanOrEqual(1500);
    expect(rawPhrasalVerbs.particles.length).toBe(10);
    const pvIds = new Set<string>();
    for (const item of rawPhrasalVerbs.items) {
      expect(item.id.startsWith('en_pv_')).toBe(true);
      expect(pvIds.has(item.id)).toBe(false);
      pvIds.add(item.id);
      expect(item.def.length).toBeGreaterThan(0);
      expect(item.ex.length).toBeGreaterThan(0);
    }

    expect(rawRoots500.total).toBe(500);
    expect(rawRoots500.items.length).toBe(500);
    expect(rawKnowledgeIndex.totalArticles).toBeGreaterThanOrEqual(80);
    expect(rawKnowledgeIndex.domains.length).toBe(6);

    expect(rawSciqBank.total).toBeGreaterThanOrEqual(700);
    for (const q of rawSciqBank.items.slice(0, 50)) {
      expect(q.ans).toBeGreaterThanOrEqual(0);
      expect(q.ans).toBeLessThan(q.opts.length);
      expect(q.exp.length).toBeGreaterThanOrEqual(30);
    }

    expect(ENGLISH_MINIMAL_PAIRS.length).toBe(14);
    expect(ENGLISH_CONNECTED_SPEECH.length).toBe(6);
    expect(ENGLISH_ROOT_FAMILIES.length).toBe(40);
    const rootIds = new Set<string>();
    for (const f of ENGLISH_ROOT_FAMILIES) {
      expect(rootIds.has(f.id)).toBe(false);
      rootIds.add(f.id);
      expect(f.derivedWords.length).toBeGreaterThanOrEqual(3);
      for (const dw of f.derivedWords) {
        if (dw.vocabId) {
          expect(Boolean(ENGLISH_VOCAB_MAP[dw.vocabId])).toBe(true);
        }
      }
    }
  });
});
