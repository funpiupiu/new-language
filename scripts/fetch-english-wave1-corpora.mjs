#!/usr/bin/env node
/**
 * Fetches verified Wave-1 open-licensed English–Vietnamese & Spoken corpora:
 *   1. NGSL-Spoken v1.2 (CC BY-SA 4.0) -> corpora/english/01_cefr_wordlists/NGSL-Spoken_1.2_en.csv
 *   2. Kaikki viwiktionary (CC BY-SA 4.0) -> corpora/english/04_bilingual_en_vi/viwiktionary-en-vi.json
 *   3. OPUS-Tatoeba en-vi (CC BY 2.0 / CC0) -> corpora/english/04_bilingual_en_vi/tatoeba-en-vi.jsonl
 * Also removes the misaligned opus100-en-vi-sample.jsonl if present.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import readline from 'node:readline';
import { Readable } from 'node:stream';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CORPORA_DIR = path.join(ROOT, 'corpora', 'english');
const WORDLIST_DIR = path.join(CORPORA_DIR, '01_cefr_wordlists');
const BILINGUAL_DIR = path.join(CORPORA_DIR, '04_bilingual_en_vi');

const NGSL_SPOKEN_URL =
  'https://raw.githubusercontent.com/koba-ninkigumi/ngsl/master/NGSL-Spoken_1.2_en.csv';
const VIWIKTIONARY_URL =
  'https://kaikki.org/viwiktionary/raw-wiktextract-data.jsonl.gz';
const TATOEBA_ZIP_URL =
  'https://object.pouta.csc.fi/OPUS-Tatoeba/v2023-04-12/moses/en-vi.txt.zip';

function cleanGloss(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let s = raw
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > 140) {
    s = s.slice(0, 137).replace(/\s+\S*$/, '') + '…';
  }
  return s;
}

function isLowValueGloss(gloss) {
  const lower = gloss.toLowerCase();
  return (
    !lower ||
    lower.startsWith('dạng ') ||
    lower.startsWith('số nhiều của ') ||
    lower.startsWith('quá khứ của ') ||
    lower.startsWith('phân từ ')
  );
}

async function fetchNgslSpoken() {
  const outPath = path.join(WORDLIST_DIR, 'NGSL-Spoken_1.2_en.csv');
  console.log('1/3 Downloading NGSL-Spoken_1.2_en.csv...');
  const res = await fetch(NGSL_SPOKEN_URL);
  if (!res.ok) throw new Error(`NGSL-Spoken HTTP ${res.status}`);
  const text = await res.text();
  await fsp.writeFile(outPath, text, 'utf8');
  const lines = text.split(/\r?\n/).filter(Boolean).length;
  console.log(`  Saved ${path.relative(ROOT, outPath)} (${lines} lines)`);
}

async function fetchViwiktionary() {
  const outPath = path.join(BILINGUAL_DIR, 'viwiktionary-en-vi.json');
  console.log('2/3 Streaming & extracting English->Vietnamese entries from viwiktionary...');
  const res = await fetch(VIWIKTIONARY_URL);
  if (!res.ok || !res.body) throw new Error(`viwiktionary HTTP ${res.status}`);

  const dict = Object.create(null);
  const gunzip = zlib.createGunzip();
  const nodeStream = Readable.fromWeb(res.body);
  const rl = readline.createInterface({
    input: nodeStream.pipe(gunzip),
    crlfDelay: Infinity,
  });

  let totalLines = 0;
  let keptEn = 0;

  for await (const line of rl) {
    totalLines++;
    if (!line || line[0] !== '{') continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }
    if (obj.lang_code !== 'en' || !obj.word) continue;
    const key = String(obj.word).trim().toLowerCase();
    if (!key || key.length > 48) continue;

    const senses = Array.isArray(obj.senses) ? obj.senses : [];
    const glosses = [];
    for (const sense of senses) {
      if (!Array.isArray(sense.glosses)) continue;
      for (const g of sense.glosses) {
        const cleaned = cleanGloss(g);
        if (cleaned && !glosses.includes(cleaned)) {
          glosses.push(cleaned);
        }
      }
      if (glosses.length >= 3) break;
    }
    if (glosses.length === 0) continue;

    // Prefer non-inflection glosses
    const primary = glosses.find((g) => !isLowValueGloss(g)) ?? glosses[0];
    if (!dict[key]) {
      dict[key] = { vi: primary, defs: glosses.slice(0, 2) };
      keptEn++;
    } else if (isLowValueGloss(dict[key].vi) && !isLowValueGloss(primary)) {
      dict[key] = { vi: primary, defs: glosses.slice(0, 2) };
    }
  }

  await fsp.writeFile(outPath, JSON.stringify(dict), 'utf8');
  const sizeMb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  console.log(
    `  Processed ${totalLines.toLocaleString()} viwiktionary lines -> ${keptEn.toLocaleString()} EN->VI headwords (${sizeMb} MB)`
  );
}

async function fetchTatoeba() {
  const outPath = path.join(BILINGUAL_DIR, 'tatoeba-en-vi.jsonl');
  const tmpDir = path.join(BILINGUAL_DIR, '_tatoeba_tmp');
  const zipPath = path.join(tmpDir, 'en-vi.txt.zip');

  console.log('3/3 Downloading & extracting OPUS-Tatoeba en-vi...');
  await fsp.mkdir(tmpDir, { recursive: true });

  const res = await fetch(TATOEBA_ZIP_URL);
  if (!res.ok) throw new Error(`Tatoeba HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fsp.writeFile(zipPath, buf);

  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${tmpDir}' -Force`,
    ],
    { stdio: 'inherit' }
  );

  const enFile = path.join(tmpDir, 'Tatoeba.en-vi.en');
  const viFile = path.join(tmpDir, 'Tatoeba.en-vi.vi');
  const enLines = (await fsp.readFile(enFile, 'utf8')).split(/\r?\n/);
  const viLines = (await fsp.readFile(viFile, 'utf8')).split(/\r?\n/);

  const count = Math.min(enLines.length, viLines.length);
  const outLines = [];
  for (let i = 0; i < count; i++) {
    const en = enLines[i].trim();
    const vi = viLines[i].trim();
    if (!en || !vi) continue;
    if (en.length < 12 || en.length > 160 || vi.length > 200) continue;
    outLines.push(JSON.stringify({ en, vi }));
  }

  await fsp.writeFile(outPath, outLines.join('\n') + '\n', 'utf8');
  await fsp.rm(tmpDir, { recursive: true, force: true });
  console.log(`  Saved ${path.relative(ROOT, outPath)} (${outLines.length.toLocaleString()} clean EN-VI pairs)`);
}

async function main() {
  await fsp.mkdir(WORDLIST_DIR, { recursive: true });
  await fsp.mkdir(BILINGUAL_DIR, { recursive: true });

  await fetchNgslSpoken();
  await fetchViwiktionary();
  await fetchTatoeba();

  const opusPath = path.join(BILINGUAL_DIR, 'opus100-en-vi-sample.jsonl');
  if (fs.existsSync(opusPath)) {
    await fsp.unlink(opusPath);
    console.log('Removed misaligned opus100-en-vi-sample.jsonl');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
