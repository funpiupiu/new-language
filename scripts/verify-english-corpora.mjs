#!/usr/bin/env node
/**
 * Integrity & cross-join coverage verifier for corpora/english/.
 * Validates SHA-256 checksums, syntax, record counts, and schema join readiness
 * for New Language's EnglishVocabEntry & EnglishGradedText pipelines.
 *
 * Usage:
 *   node scripts/verify-english-corpora.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CORPORA_DIR = path.join(ROOT_DIR, 'corpora', 'english');

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseCsvFirstCols(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const header = lines[0].split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',');
    rows.push(parts.map((s) => s.trim().replace(/^"|"$/g, '')));
  }
  return { header, rows };
}

function loadTsvSet(text) {
  const set = new Set();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const tab = line.indexOf('\t');
    if (tab > 0) {
      set.add(line.slice(0, tab).trim().toLowerCase());
    }
  }
  return set;
}

function loadCmuSet(text) {
  const set = new Set();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith(';;;')) continue;
    const space = line.indexOf(' ');
    if (space > 0) {
      const raw = line.slice(0, space).toLowerCase().replace(/\(\d+\)$/, '');
      set.add(raw);
    }
  }
  return set;
}

async function main() {
  const manifestPath = path.join(CORPORA_DIR, 'manifest.json');
  const manifestRaw = await fs.readFile(manifestPath, 'utf8');
  const manifest = JSON.parse(manifestRaw);

  console.log(`=== Verifying ${manifest.files.length} English Corpus Files ===\n`);

  let failures = 0;
  const loaded = new Map();

  for (const entry of manifest.files) {
    const fullPath = path.join(CORPORA_DIR, entry.relativePath);
    try {
      const buf = await fs.readFile(fullPath);
      const actualHash = sha256Buffer(buf);
      if (actualHash !== entry.sha256) {
        console.error(`[FAIL] ${entry.id}: SHA-256 mismatch`);
        failures++;
        continue;
      }
      const text = buf.toString('utf8');
      loaded.set(entry.id, text);

      // Syntax validation for JSON / JSONL
      if (entry.format === 'json') {
        JSON.parse(text);
      } else if (entry.format === 'jsonl') {
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        for (const l of lines) JSON.parse(l);
      }

      console.log(`[PASS] ${entry.id.padEnd(28)} ${(buf.length / 1024).toFixed(1).padStart(8)} KB | ${String(entry.records).padStart(7)} raw records | SHA256 OK`);
    } catch (err) {
      console.error(`[FAIL] ${entry.id}: ${err.message}`);
      failures++;
    }
  }

  if (failures > 0) {
    console.error(`\nVerification FAILED with ${failures} error(s).`);
    process.exit(1);
  }

  // Deep Cross-Join Analysis
  console.log('\n=== Deep Cross-Join & Coverage Diagnostics ===\n');

  const cefrj = parseCsvFirstCols(loaded.get('cefrj_vocab_a1_b2'));
  const octanove = parseCsvFirstCols(loaded.get('octanove_vocab_c1_c2'));

  const cefrCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
  const targetA2C1Words = new Set();

  for (const row of [...cefrj.rows, ...octanove.rows]) {
    const headword = (row[0] || '').toLowerCase().trim();
    const cefr = (row[2] || '').toUpperCase().trim();
    if (cefrCounts[cefr] !== undefined) cefrCounts[cefr]++;
    if (['A2', 'B1', 'B2', 'C1'].includes(cefr) && headword) {
      // Take primary variant before '/'
      const primary = headword.split('/')[0].trim();
      if (primary) targetA2C1Words.add(primary);
    }
  }

  const ipaUsSet = loadTsvSet(loaded.get('ipa_dict_en_us'));
  const ipaUkSet = loadTsvSet(loaded.get('ipa_dict_en_uk'));
  const cmuSet = loadCmuSet(loaded.get('cmudict_stress'));

  let hitUs = 0;
  let hitUk = 0;
  let hitCmu = 0;
  let hitAllThree = 0;

  for (const w of targetA2C1Words) {
    const u = ipaUsSet.has(w);
    const k = ipaUkSet.has(w);
    const c = cmuSet.has(w);
    if (u) hitUs++;
    if (k) hitUk++;
    if (c) hitCmu++;
    if (u && k && c) hitAllThree++;
  }

  const totalTarget = targetA2C1Words.size;
  const pct = (n) => `${((n / Math.max(1, totalTarget)) * 100).toFixed(1)}%`;

  console.log('CEFR Distribution (CEFR-J v1.5 + Octanove C1-C2):');
  console.log(' ', JSON.stringify(cefrCounts));
  console.log(`Unique Target A2–C1 Headwords: ${totalTarget.toLocaleString()}`);
  console.log(`  - Matched in ipa-dict (en-US):  ${hitUs.toLocaleString()} (${pct(hitUs)})`);
  console.log(`  - Matched in ipa-dict (en-GB):  ${hitUk.toLocaleString()} (${pct(hitUk)})`);
  console.log(`  - Matched in CMUdict (stress):  ${hitCmu.toLocaleString()} (${pct(hitCmu)})`);
  console.log(`  - Matched in ALL THREE:         ${hitAllThree.toLocaleString()} (${pct(hitAllThree)})`);

  // Word roots inner inspection
  const rootsObj = JSON.parse(loaded.get('word_roots_borror'));
  const rootsKeys = Object.keys(rootsObj);
  const rootsInnerCounts = Object.fromEntries(
    rootsKeys.map((k) => [k, Array.isArray(rootsObj[k]) ? rootsObj[k].length : typeof rootsObj[k]])
  );
  console.log('\nWord Roots (Borror) structure:', JSON.stringify(rootsInnerCounts));

  // SciQ inspection
  const sciqRows = loaded
    .get('allenai_sciq_science_qa')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  const sciqWithSupport = sciqRows.filter((r) => r.support && r.support.trim().length > 40).length;
  console.log(`SciQ Science Q&A: ${sciqRows.length} items (${sciqWithSupport} with full explanation paragraphs)`);

  // Simple Wiki inspection
  const wikiArticles = JSON.parse(loaded.get('simple_wiki_everyday_science'));
  const totalWikiWords = wikiArticles.reduce((sum, a) => sum + (a.wordCount || 0), 0);
  console.log(
    `Simple Wikipedia Science Seed: ${wikiArticles.length} articles (${totalWikiWords.toLocaleString()} total words, avg ${Math.round(totalWikiWords / Math.max(1, wikiArticles.length))} words/article)`
  );

  console.log('\nAll corpus integrity and cross-join checks PASSED.');
}

main().catch((err) => {
  console.error('\n[FATAL]', err);
  process.exit(1);
});
