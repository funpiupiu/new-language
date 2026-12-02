#!/usr/bin/env node
/**
 * Reproducible downloader for open-licensed English linguistic & science corpora
 * powering the A2 -> C1 knowledge expansion of New Language.
 *
 * Usage:
 *   node scripts/fetch-english-corpora.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CORPORA_DIR = path.join(ROOT_DIR, 'corpora', 'english');

const USER_AGENT = 'NewLanguageCorpusFetcher/1.0 (https://github.com/funpiupiu/new-language; educational-open-corpus)';

const DIRECT_FILES = [
  {
    id: 'cefrj_vocab_a1_b2',
    pillar: '01_cefr_wordlists',
    filename: 'cefrj-vocabulary-profile-1.5.csv',
    url: 'https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv',
    license: 'CEFR-J Open License (Attribution, TUFS)',
    source: 'https://github.com/openlanguageprofiles/olp-en-cefrj',
    format: 'csv',
    description: 'CEFR-J Vocabulary Profile v1.5 (A1–B2 headwords with POS and CEFR tags)',
  },
  {
    id: 'octanove_vocab_c1_c2',
    pillar: '01_cefr_wordlists',
    filename: 'octanove-vocabulary-profile-c1c2-1.0.csv',
    url: 'https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv',
    license: 'CC BY-SA 4.0',
    source: 'https://github.com/openlanguageprofiles/olp-en-cefrj',
    format: 'csv',
    description: 'Octanove C1–C2 Vocabulary Profile v1.0 extending CEFR-J to advanced levels',
  },
  {
    id: 'ngsl_core_2800',
    pillar: '01_cefr_wordlists',
    filename: 'NGSL-1.01.csv',
    url: 'https://raw.githubusercontent.com/koba-ninkigumi/ngsl/master/NGSL-1.01.csv',
    license: 'CC BY-SA 4.0',
    source: 'https://www.newgeneralservicelist.com/',
    format: 'csv',
    description: 'New General Service List (~2,800 core words covering ~92% of general English)',
  },
  {
    id: 'nawl_academic_960',
    pillar: '01_cefr_wordlists',
    filename: 'NAWL-1.0.csv',
    url: 'https://raw.githubusercontent.com/koba-ninkigumi/ngsl/master/NAWL-1.0.csv',
    license: 'CC BY-SA 4.0',
    source: 'https://www.newgeneralservicelist.com/nawl',
    format: 'csv',
    description: 'New Academic Word List (~960 high-frequency academic & non-fiction words)',
  },
  {
    id: 'ipa_dict_en_us',
    pillar: '02_pronunciation_ipa',
    filename: 'ipa-dict-en_US.txt',
    url: 'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_US.txt',
    license: 'MIT / CC BY-SA 4.0',
    source: 'https://github.com/open-dict-data/ipa-dict',
    format: 'tsv',
    description: 'General American (en-US) IPA phonetic transcriptions',
  },
  {
    id: 'ipa_dict_en_uk',
    pillar: '02_pronunciation_ipa',
    filename: 'ipa-dict-en_UK.txt',
    url: 'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_UK.txt',
    license: 'MIT / CC BY-SA 4.0',
    source: 'https://github.com/open-dict-data/ipa-dict',
    format: 'tsv',
    description: 'Received Pronunciation (en-GB) IPA phonetic transcriptions',
  },
  {
    id: 'cmudict_stress',
    pillar: '02_pronunciation_ipa',
    filename: 'cmudict.dict',
    url: 'https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict',
    license: 'BSD-2-Clause',
    source: 'https://github.com/cmusphinx/cmudict',
    format: 'cmudict',
    description: 'CMU Pronouncing Dictionary with ARPAbet syllable stress markers (0/1/2)',
  },
  {
    id: 'word_roots_borror',
    pillar: '03_morphology_phrasal',
    filename: 'word-roots-borror.json',
    url: 'https://raw.githubusercontent.com/151henry151/word_roots/master/web/public/dictionary.json',
    license: 'MIT (code/extract) · Reference: Borror Word Roots',
    source: 'https://github.com/151henry151/word_roots',
    format: 'json',
    description: 'Latin & Greek roots and scientific combining forms dictionary',
  },
  {
    id: 'phrasal_verbs_en',
    pillar: '03_morphology_phrasal',
    filename: 'phrasal-verbs.json',
    url: 'https://raw.githubusercontent.com/WithEnglishWeCan/generated-english-phrasal-verbs/master/phrasal.verbs.build.json',
    license: 'MIT',
    source: 'https://github.com/WithEnglishWeCan/generated-english-phrasal-verbs',
    format: 'json',
    description: 'Structured English phrasal verbs with definitions, examples, and synonyms',
  },
];

const SIMPLE_WIKI_SCIENCE_TOPICS = [
  'Rayleigh_scattering',
  'Rainbow',
  'Lightning',
  'Gravity',
  'Sound',
  'Doppler_effect',
  'Static_electricity',
  'Magnetism',
  'Sleep',
  'Dream',
  'Yawn',
  'Fever',
  'Immune_system',
  'Memory',
  'Caffeine',
  'Circadian_rhythm',
  'Photosynthesis',
  'Greenhouse_effect',
  'Tide',
  'Earthquake',
  'Volcano',
  'Aurora',
  'Black_hole',
  'Season',
  'Fermentation',
  'Rust',
  'Soap',
  'Ice',
  'Bioluminescence',
  'Hibernation',
];

async function fetchWithRetry(url, retries = 3) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
  }
  throw lastError;
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function countRecords(text, format) {
  if (format === 'csv') {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    return Math.max(0, lines.length - 1); // exclude header
  }
  if (format === 'tsv' || format === 'cmudict') {
    return text.split(/\r?\n/).filter((l) => l.trim().length > 0 && !l.startsWith(';;;')).length;
  }
  if (format === 'jsonl') {
    return text.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
  }
  if (format === 'json') {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.length;
    if (parsed && typeof parsed === 'object') return Object.keys(parsed).length;
  }
  return 0;
}

async function downloadDirectFiles() {
  const results = [];
  for (const item of DIRECT_FILES) {
    const targetDir = path.join(CORPORA_DIR, item.pillar);
    await fs.mkdir(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, item.filename);

    process.stdout.write(`Downloading ${item.id} (${item.filename})... `);
    const res = await fetchWithRetry(item.url);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(targetPath, buf);

    const text = buf.toString('utf8');
    const records = countRecords(text, item.format);
    const sha256 = sha256Buffer(buf);

    console.log(`OK (${(buf.length / 1024).toFixed(1)} KB, ${records.toLocaleString()} records)`);

    results.push({
      id: item.id,
      pillar: item.pillar,
      relativePath: `${item.pillar}/${item.filename}`,
      url: item.url,
      source: item.source,
      license: item.license,
      format: item.format,
      description: item.description,
      bytes: buf.length,
      records,
      sha256,
    });
  }
  return results;
}

async function downloadHfPaginatedJsonl({
  id,
  pillar,
  filename,
  dataset,
  config,
  split,
  maxRows,
  license,
  source,
  description,
  transformRow,
}) {
  const targetDir = path.join(CORPORA_DIR, pillar);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, filename);

  process.stdout.write(`Fetching HF dataset ${dataset} (${split}, up to ${maxRows} rows)... `);
  const pageSize = 100;
  const lines = [];

  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const length = Math.min(pageSize, maxRows - offset);
    const url = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(dataset)}&config=${encodeURIComponent(config)}&split=${encodeURIComponent(split)}&offset=${offset}&length=${length}`;
    const res = await fetchWithRetry(url);
    const data = await res.json();
    const rows = data.rows || [];
    if (rows.length === 0) break;

    for (const entry of rows) {
      const transformed = transformRow(entry.row);
      if (transformed) {
        lines.push(JSON.stringify(transformed));
      }
    }
    if (rows.length < length) break;
  }

  const content = lines.join('\n') + '\n';
  const buf = Buffer.from(content, 'utf8');
  await fs.writeFile(targetPath, buf);

  console.log(`OK (${(buf.length / 1024).toFixed(1)} KB, ${lines.length.toLocaleString()} records)`);

  return {
    id,
    pillar,
    relativePath: `${pillar}/${filename}`,
    url: `https://huggingface.co/datasets/${dataset}`,
    source,
    license,
    format: 'jsonl',
    description,
    bytes: buf.length,
    records: lines.length,
    sha256: sha256Buffer(buf),
  };
}

async function downloadSimpleWikiScience() {
  const pillar = '05_science_knowledge';
  const filename = 'simple-wiki-everyday-science.json';
  const targetDir = path.join(CORPORA_DIR, pillar);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, filename);

  process.stdout.write(`Fetching ${SIMPLE_WIKI_SCIENCE_TOPICS.length} Simple English Wikipedia science articles... `);
  const articles = [];

  for (const slug of SIMPLE_WIKI_SCIENCE_TOPICS) {
    const apiUrl = `https://simple.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exsectionformat=plain&titles=${encodeURIComponent(slug)}&redirects=1&format=json`;
    const res = await fetchWithRetry(apiUrl);
    const json = await res.json();
    const pages = json?.query?.pages || {};
    const page = Object.values(pages)[0];
    if (!page || page.missing || !page.extract) {
      console.warn(`\n  [WARN] Missing Simple Wiki page for ${slug}`);
      continue;
    }

    const extract = page.extract.trim();
    const wordCount = extract.split(/\s+/).filter(Boolean).length;
    articles.push({
      slug,
      pageId: page.pageid,
      title: page.title,
      url: `https://simple.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
      license: 'CC BY-SA 4.0',
      wordCount,
      extract,
    });
  }

  const content = JSON.stringify(articles, null, 2) + '\n';
  const buf = Buffer.from(content, 'utf8');
  await fs.writeFile(targetPath, buf);

  console.log(`OK (${(buf.length / 1024).toFixed(1)} KB, ${articles.length} articles)`);

  return {
    id: 'simple_wiki_everyday_science',
    pillar,
    relativePath: `${pillar}/${filename}`,
    url: 'https://simple.wikipedia.org/w/api.php',
    source: 'https://simple.wikipedia.org/',
    license: 'CC BY-SA 4.0',
    format: 'json',
    description: 'Curated 30 everyday science articles ("10 vạn câu hỏi vì sao" seed corpus) from Simple English Wikipedia',
    bytes: buf.length,
    records: articles.length,
    sha256: sha256Buffer(buf),
  };
}

async function main() {
  console.log('=== New Language · English Open Corpus Fetcher ===\n');
  await fs.mkdir(CORPORA_DIR, { recursive: true });

  const entries = [];

  // 1-3: Wordlists, IPA/CMU, Morphology & Phrasal Verbs
  entries.push(...(await downloadDirectFiles()));

  // 4: Bilingual EN-VI parallel sentences (OPUS-100 test split)
  entries.push(
    await downloadHfPaginatedJsonl({
      id: 'opus100_en_vi_parallel',
      pillar: '04_bilingual_en_vi',
      filename: 'opus100-en-vi-sample.jsonl',
      dataset: 'Helsinki-NLP/opus-100',
      config: 'en-vi',
      split: 'test',
      maxRows: 1000,
      license: 'Open / OPUS Attribution (research & educational)',
      source: 'https://huggingface.co/datasets/Helsinki-NLP/opus-100',
      description: '1,000 English–Vietnamese parallel sentence pairs for contextual example mining',
      transformRow: (row) => {
        const en = row?.translation?.en?.trim();
        const vi = row?.translation?.vi?.trim();
        if (!en || !vi) return null;
        return { en, vi };
      },
    })
  );

  // 5a: AllenAI SciQ (1,000 validation science Q&A with supporting explanation paragraphs)
  entries.push(
    await downloadHfPaginatedJsonl({
      id: 'allenai_sciq_science_qa',
      pillar: '05_science_knowledge',
      filename: 'sciq-science-qa.jsonl',
      dataset: 'allenai/sciq',
      config: 'default',
      split: 'validation',
      maxRows: 1000,
      license: 'CC BY-NC 3.0 (AllenAI SciQ)',
      source: 'https://huggingface.co/datasets/allenai/sciq',
      description: '1,000 crowdsourced science questions with supporting explanation passages (Physics, Chemistry, Biology, Earth Science)',
      transformRow: (row) => ({
        question: row.question,
        correct_answer: row.correct_answer,
        distractors: [row.distractor1, row.distractor2, row.distractor3].filter(Boolean),
        support: row.support || '',
      }),
    })
  );

  // 5b: Simple English Wikipedia Everyday Science Seed Pack (30 articles)
  entries.push(await downloadSimpleWikiScience());

  const totalBytes = entries.reduce((sum, e) => sum + e.bytes, 0);
  const manifest = {
    generatedAt: new Date().toISOString(),
    totalFiles: entries.length,
    totalBytes,
    totalMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    files: entries,
  };

  const manifestPath = path.join(CORPORA_DIR, 'manifest.json');
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(`\nDone! Downloaded ${entries.length} corpus files (${manifest.totalMB} MB).`);
  console.log(`Manifest written to: ${manifestPath}`);
}

main().catch((err) => {
  console.error('\n[FATAL]', err);
  process.exit(1);
});
