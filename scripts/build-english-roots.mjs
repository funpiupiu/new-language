#!/usr/bin/env node
/**
 * Extracts 500 high-utility Latin & Greek word roots from
 * corpora/english/03_morphology_phrasal/word-roots-borror.json into
 * public/data/en/word-roots-500.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SOURCE_FILE = path.join(ROOT, 'corpora', 'english', '03_morphology_phrasal', 'word-roots-borror.json');
const OUT_FILE = path.join(ROOT, 'public', 'data', 'en', 'word-roots-500.json');

function main() {
  if (!fs.existsSync(SOURCE_FILE)) {
    throw new Error(`Missing ${SOURCE_FILE}. Run "npm run corpora:fetch" first.`);
  }

  const raw = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf8'));
  const entries = Array.isArray(raw.entries) ? raw.entries : [];
  const seen = new Set();
  const items = [];

  for (const e of entries) {
    if (!e || !e.roots || !e.meaning) continue;
    if (e.langCode !== 'L' && e.langCode !== 'G') continue;

    const root = String(e.roots).trim();
    const meaningEn = String(e.meaning).replace(/\s+/g, ' ').trim();
    if (root.length < 2 || root.length > 24) continue;
    if (meaningEn.length < 4 || meaningEn.length > 120) continue;
    // Skip overly obscure single-letter or symbol roots
    if (!/^[a-zA-Z,\s-]+$/.test(root)) continue;

    const dedupKey = `${e.langCode}:${root.toLowerCase()}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    items.push({
      id: `borror_${e.id}`,
      root,
      origin: e.langCode === 'L' ? 'Latin' : 'Greek',
      meaningEn,
    });

    if (items.length >= 500) break;
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const payload = {
    generatedAt: new Date().toISOString(),
    total: items.length,
    items,
  };
  const json = JSON.stringify(payload);
  fs.writeFileSync(OUT_FILE, json, 'utf8');
  console.log(`Wrote ${path.relative(ROOT, OUT_FILE)}: ${items.length} roots (${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`);
}

main();
