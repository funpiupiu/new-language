#!/usr/bin/env node
/**
 * Build-time ETL pipeline: Compiles open-source English corpora (CEFR-J v1.5,
 * Octanove C1-C2, NGSL 1.01, NAWL 1.0, ipa-dict US/UK, CMUdict) into compact,
 * lazy-loadable CEFR JSON shards under public/data/en/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CORPORA_DIR = path.join(ROOT, 'corpora', 'english');
const OUT_DIR = path.join(ROOT, 'public', 'data', 'en');

const TARGET_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LEVEL_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };

function readText(relPath) {
  const fullPath = path.join(CORPORA_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing corpus file: ${fullPath}. Run "node scripts/fetch-english-corpora.mjs" first.`);
  }
  return fs.readFileSync(fullPath, 'utf8');
}

function parseCsvLine(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

function normalizePos(rawPos) {
  const cleaned = rawPos.trim().toLowerCase();
  const map = {
    noun: 'Noun',
    verb: 'Verb',
    adjective: 'Adjective',
    adverb: 'Adverb',
    preposition: 'Preposition',
    conjunction: 'Conjunction',
    pronoun: 'Pronoun',
    determiner: 'Determiner',
    interjection: 'Interjection',
    number: 'Number',
    'modal auxiliary': 'Modal',
    'be-verb': 'Verb',
    'do-verb': 'Verb',
    'have-verb': 'Verb',
    'infinitive-to': 'Particle',
  };
  return map[cleaned] || (cleaned ? cleaned[0].toUpperCase() + cleaned.slice(1) : 'Word');
}

function pickCanonicalHeadword(raw) {
  const first = raw.split('/')[0].trim();
  return first.replace(/\s+/g, ' ');
}

function slugifyId(word) {
  return (
    'en_lex_' +
    word
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  );
}

function loadIpaDict(relPath) {
  const map = new Map();
  const lines = readText(relPath).split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith('#')) continue;
    const tabIdx = line.indexOf('\t');
    if (tabIdx === -1) continue;
    const key = line.slice(0, tabIdx).trim().toLowerCase();
    const rawIpa = line.slice(tabIdx + 1).trim();
    const firstIpa = rawIpa.split(',')[0].trim();
    if (key && firstIpa && !map.has(key)) {
      map.set(key, firstIpa);
    }
  }
  return map;
}

function loadCmuStress(relPath) {
  const map = new Map();
  const lines = readText(relPath).split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith(';;;')) continue;
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    let word = parts[0].toLowerCase();
    // Skip alternate pronunciations like word(2)
    if (word.includes('(')) continue;
    const stresses = [];
    for (let i = 1; i < parts.length; i++) {
      const m = parts[i].match(/[012]$/);
      if (m) stresses.push(Number(m[0]));
    }
    if (stresses.length > 0 && !map.has(word)) {
      map.set(word, stresses);
    }
  }
  return map;
}

function loadFrequencyList(relPath) {
  const lemmaRank = new Map();
  const wordFamily = new Map();
  const lines = readText(relPath).split(/\r?\n/).filter((l) => l.trim().length > 0);
  let rank = 0;
  for (const line of lines) {
    const cols = parseCsvLine(line).filter(Boolean);
    if (cols.length === 0) continue;
    const head = cols[0].toLowerCase();
    if (head === 'lemma' || head === 'word' || head === 'headword') continue;
    rank++;
    const family = Array.from(new Set(cols.map((c) => c.toLowerCase())));
    for (const form of family) {
      if (!lemmaRank.has(form)) {
        lemmaRank.set(form, rank);
        wordFamily.set(form, family.slice(0, 6));
      }
    }
  }
  return { lemmaRank, wordFamily };
}

/**
 * Splits a single English word into N orthographic syllables aligned to CMUdict
 * vowel-stress count so StressPatternBar displays accurate stress position.
 */
function buildSyllables(word, stresses) {
  if (!stresses || stresses.length <= 1 || word.includes(' ')) {
    const isStressed = stresses ? stresses.includes(1) : true;
    return [[word, isStressed ? 1 : 0]];
  }

  const count = stresses.length;
  const primaryIdx = Math.max(0, stresses.indexOf(1));

  // Find vowel cluster centers in the word
  const vowelClusters = [];
  const re = /[aeiouy]+/gi;
  let match;
  while ((match = re.exec(word)) !== null) {
    vowelClusters.push({ start: match.index, end: match.index + match[0].length });
  }

  // If silent trailing 'e' creates an extra cluster, drop it when we have more clusters than stresses
  if (
    vowelClusters.length > count &&
    word.toLowerCase().endsWith('e') &&
    !word.toLowerCase().endsWith('le')
  ) {
    vowelClusters.pop();
  }

  let pieces = [];
  if (vowelClusters.length === count) {
    let cursor = 0;
    for (let i = 0; i < count; i++) {
      if (i === count - 1) {
        pieces.push(word.slice(cursor));
      } else {
        const gapStart = vowelClusters[i].end;
        const gapEnd = vowelClusters[i + 1].start;
        const gapLen = gapEnd - gapStart;
        const splitAt = gapLen <= 1 ? gapStart : gapStart + Math.floor(gapLen / 2);
        pieces.push(word.slice(cursor, splitAt));
        cursor = splitAt;
      }
    }
  } else {
    // Fallback: proportional split into `count` non-empty chunks
    const chunkLen = word.length / count;
    let cursor = 0;
    for (let i = 0; i < count; i++) {
      const next = i === count - 1 ? word.length : Math.max(cursor + 1, Math.round((i + 1) * chunkLen));
      pieces.push(word.slice(cursor, next));
      cursor = next;
    }
  }

  pieces = pieces.filter((p) => p.length > 0);
  if (pieces.length === 0) return [[word, 1]];
  const safePrimary = Math.min(primaryIdx, pieces.length - 1);
  return pieces.map((text, idx) => [text, idx === safePrimary ? 1 : 0]);
}

function loadViwiktionary() {
  const fullPath = path.join(CORPORA_DIR, '04_bilingual_en_vi', 'viwiktionary-en-vi.json');
  if (!fs.existsSync(fullPath)) return Object.create(null);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function loadTatoebaExamples() {
  const fullPath = path.join(CORPORA_DIR, '04_bilingual_en_vi', 'tatoeba-en-vi.jsonl');
  const byToken = new Map();
  if (!fs.existsSync(fullPath)) return byToken;

  const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line) continue;
    let pair;
    try {
      pair = JSON.parse(line);
    } catch {
      continue;
    }
    if (!pair.en || !pair.vi) continue;
    if (pair.en.length < 24 || pair.en.length > 110) continue;
    const tokens = pair.en.toLowerCase().match(/[a-z]{2,}/g) || [];
    for (const tok of tokens) {
      if (!byToken.has(tok)) {
        byToken.set(tok, [pair.en, pair.vi]);
      }
    }
  }
  return byToken;
}

function main() {
  console.log('Building English CEFR A1-C1 lexicon shards...');

  const ipaUsMap = loadIpaDict('02_pronunciation_ipa/ipa-dict-en_US.txt');
  const ipaUkMap = loadIpaDict('02_pronunciation_ipa/ipa-dict-en_UK.txt');
  const cmuMap = loadCmuStress('02_pronunciation_ipa/cmudict.dict');
  const ngsl = loadFrequencyList('01_cefr_wordlists/NGSL-1.01.csv');
  const nawl = loadFrequencyList('01_cefr_wordlists/NAWL-1.0.csv');
  const ngslSpoken = loadFrequencyList('01_cefr_wordlists/NGSL-Spoken_1.2_en.csv');
  const bsl = loadFrequencyList('01_cefr_wordlists/BSL-1.01.txt');
  const tsl = loadFrequencyList('01_cefr_wordlists/TSL-1.1_en.csv');
  const viDict = loadViwiktionary();
  const tatoebaByWord = loadTatoebaExamples();

  // Collect headwords from CEFR-J (A1-B2) + Octanove (C1-C2)
  const rawEntries = new Map();

  const ingestCsv = (relPath) => {
    const lines = readText(relPath).split(/\r?\n/).slice(1);
    for (const line of lines) {
      if (!line.trim()) continue;
      const cols = parseCsvLine(line);
      if (cols.length < 3) continue;
      const canonical = pickCanonicalHeadword(cols[0]);
      const pos = normalizePos(cols[1]);
      const cefr = cols[2].trim().toUpperCase();
      if (!canonical || !LEVEL_RANK[cefr]) continue;

      const key = canonical.toLowerCase();
      const existing = rawEntries.get(key);
      if (!existing) {
        rawEntries.set(key, {
          word: canonical,
          cefr,
          posSet: new Set([pos]),
        });
      } else {
        existing.posSet.add(pos);
        // Keep the lowest CEFR level at which the word first appears
        if (LEVEL_RANK[cefr] < LEVEL_RANK[existing.cefr]) {
          existing.cefr = cefr;
        }
      }
    }
  };

  ingestCsv('01_cefr_wordlists/cefrj-vocabulary-profile-1.5.csv');
  ingestCsv('01_cefr_wordlists/octanove-vocabulary-profile-c1c2-1.0.csv');

  const shards = { A1: [], A2: [], B1: [], B2: [], C1: [], C2: [] };
  const usedIds = new Set();
  let matchedUs = 0;
  let matchedUk = 0;
  let matchedCmu = 0;
  let matchedVi = 0;
  let matchedEx = 0;
  let ngslCount = 0;
  let nawlCount = 0;
  let ngslSpokenCount = 0;
  let bslCount = 0;
  let tslCount = 0;

  for (const [key, item] of rawEntries.entries()) {
    if (!TARGET_LEVELS.includes(item.cefr)) continue;

    let id = slugifyId(item.word);
    if (!id || id === 'en_lex_') continue;
    if (usedIds.has(id)) {
      let suffix = 2;
      while (usedIds.has(`${id}_${suffix}`)) suffix++;
      id = `${id}_${suffix}`;
    }
    usedIds.add(id);

    const us = ipaUsMap.get(key);
    const uk = ipaUkMap.get(key);
    const stresses = cmuMap.get(key);

    if (us) matchedUs++;
    if (uk) matchedUk++;
    if (stresses) matchedCmu++;

    const ngslRank = ngsl.lemmaRank.get(key);
    const nawlRank = nawl.lemmaRank.get(key);
    const spokenRank = ngslSpoken.lemmaRank.get(key);
    const bslRank = bsl.lemmaRank.get(key);
    const tslRank = tsl.lemmaRank.get(key);
    if (ngslRank) ngslCount++;
    if (nawlRank) nawlCount++;
    if (spokenRank) ngslSpokenCount++;
    if (bslRank) bslCount++;
    if (tslRank) tslCount++;

    const viEntry = viDict[key];
    const exPair = tatoebaByWord.get(key);
    if (viEntry?.vi) matchedVi++;
    if (exPair) matchedEx++;

    const fam = ngsl.wordFamily.get(key) || nawl.wordFamily.get(key) || ngslSpoken.wordFamily.get(key);
    const pos = Array.from(item.posSet).slice(0, 2).join(' / ');

    const entry = {
      id,
      w: item.word,
      lvl: item.cefr,
      pos,
      syl: buildSyllables(item.word, stresses),
    };
    if (us) entry.us = us;
    if (uk && uk !== us) entry.uk = uk;
    if (ngslRank) entry.ngsl = ngslRank;
    if (nawlRank) entry.nawl = nawlRank;
    if (spokenRank) entry.sp = spokenRank;
    if (bslRank) entry.bsl = bslRank;
    if (tslRank) entry.tsl = tslRank;
    if (viEntry?.vi) entry.vi = viEntry.vi;
    if (exPair) entry.ex = exPair;
    if (fam && fam.length > 1) entry.fam = fam;

    shards[item.cefr].push(entry);
  }

  // Sort each shard: NGSL core first, then NAWL academic, then alphabetical
  for (const lvl of TARGET_LEVELS) {
    shards[lvl].sort((a, b) => {
      const aPriority = a.ngsl ? 0 : a.nawl ? 1 : 2;
      const bPriority = b.ngsl ? 0 : b.nawl ? 1 : 2;
      if (aPriority !== bPriority) return aPriority - bPriority;
      if (a.ngsl && b.ngsl) return a.ngsl - b.ngsl;
      if (a.nawl && b.nawl) return a.nawl - b.nawl;
      return a.w.localeCompare(b.w);
    });
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const levelCounts = {};
  let totalEntries = 0;
  for (const lvl of TARGET_LEVELS) {
    const outFile = path.join(OUT_DIR, `lexicon-${lvl.toLowerCase()}.json`);
    const json = JSON.stringify(shards[lvl]);
    fs.writeFileSync(outFile, json, 'utf8');
    levelCounts[lvl] = shards[lvl].length;
    totalEntries += shards[lvl].length;
    console.log(`  Wrote ${path.relative(ROOT, outFile)} (${shards[lvl].length} words, ${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`);
  }

  const meta = {
    generatedAt: new Date().toISOString(),
    totalWords: totalEntries,
    levels: levelCounts,
    ngslCount,
    nawlCount,
    ngslSpokenCount,
    bslCount,
    tslCount,
    coverage: {
      ipaUs: matchedUs,
      ipaUk: matchedUk,
      cmuStress: matchedCmu,
      meaningVi: matchedVi,
      examples: matchedEx,
    },
    sources: [
      'CEFR-J Vocabulary Profile v1.5 (TUFS)',
      'Octanove C1-C2 Vocabulary Profile v1.0 (CC BY-SA 4.0)',
      'NGSL v1.01, NAWL v1.0 & NGSL-Spoken v1.2 (CC BY-SA 4.0)',
      'Kaikki viwiktionary EN->VI (CC BY-SA 4.0)',
      'OPUS-Tatoeba EN-VI (CC BY 2.0 / CC0)',
      'ipa-dict en-US / en-GB (MIT / CC BY-SA 4.0)',
      'CMU Pronouncing Dictionary (BSD-2-Clause)',
    ],
  };

  const metaFile = path.join(OUT_DIR, 'lexicon-meta.json');
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2), 'utf8');
  console.log(`  Wrote ${path.relative(ROOT, metaFile)} (Total: ${totalEntries} A2-C1 headwords)`);
}

main();
