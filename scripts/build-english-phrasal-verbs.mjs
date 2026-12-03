#!/usr/bin/env node
/**
 * Compiles 360 high-frequency English Phrasal Verbs grouped by spatial particle
 * logic (up, out, off, on, in, down, over, through, back, away) from
 * corpora/english/03_morphology_phrasal/phrasal-verbs.json into
 * public/data/en/phrasal-verbs.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SOURCE_FILE = path.join(ROOT, 'corpora', 'english', '03_morphology_phrasal', 'phrasal-verbs.json');
const VI_DICT_FILE = path.join(ROOT, 'corpora', 'english', '04_bilingual_en_vi', 'viwiktionary-en-vi.json');
const IPA_US_FILE = path.join(ROOT, 'corpora', 'english', '02_pronunciation_ipa', 'ipa-dict-en_US.txt');
const OUT_FILE = path.join(ROOT, 'public', 'data', 'en', 'phrasal-verbs.json');

function loadIpaUs() {
  const map = new Map();
  if (!fs.existsSync(IPA_US_FILE)) return map;
  for (const line of fs.readFileSync(IPA_US_FILE, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const tab = line.indexOf('\t');
    if (tab === -1) continue;
    const k = line.slice(0, tab).trim().toLowerCase();
    const v = line.slice(tab + 1).trim().split(',')[0].trim();
    if (k && v && !map.has(k)) map.set(k, v);
  }
  return map;
}

function composePhraseIpa(phrase, ipaMap) {
  const exact = ipaMap.get(phrase.toLowerCase());
  if (exact) return exact;
  const parts = phrase.toLowerCase().split(/\s+/);
  const ipas = parts.map((p) => {
    const found = ipaMap.get(p);
    return found ? found.replace(/^\/|\/$/g, '') : null;
  });
  if (ipas.every(Boolean)) {
    return `/${ipas.join(' ')}/`;
  }
  return undefined;
}

const PARTICLES = [
  { id: 'up', logicVi: 'Hoàn tất · Tăng lên · Xuất hiện (give up, speed up, show up)' },
  { id: 'out', logicVi: 'Lộ ra · Cạn kiệt · Giải quyết (figure out, run out, find out)' },
  { id: 'off', logicVi: 'Tách rời · Ngừng · Hoãn lại (put off, take off, call off)' },
  { id: 'on', logicVi: 'Tiếp tục · Bật · Dựa vào (carry on, rely on, move on)' },
  { id: 'down', logicVi: 'Giảm xuống · Ghi chép · Suy sụp (break down, slow down, write down)' },
  { id: 'in', logicVi: 'Đi vào · Nộp · Tham gia (check in, hand in, fill in)' },
  { id: 'over', logicVi: 'Xem xét lại · Vượt qua · Bàn giao (get over, go over, take over)' },
  { id: 'through', logicVi: 'Xuyên suốt · Trải qua · Hoàn thành (go through, follow through, break through)' },
  { id: 'back', logicVi: 'Quay lại · Trả lại · Kìm nén (hold back, look back, pay back)' },
  { id: 'away', logicVi: 'Rời xa · Cất đi · Biến mất (give away, put away, fade away)' },
];

const PARTICLE_SET = new Set(PARTICLES.map((p) => p.id));

function slugify(phrase) {
  return (
    'en_pv_' +
    phrase
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  );
}

function main() {
  if (!fs.existsSync(SOURCE_FILE)) {
    throw new Error(`Missing ${SOURCE_FILE}. Run "npm run corpora:fetch" first.`);
  }

  const raw = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf8'));
  const viDict = fs.existsSync(VI_DICT_FILE) ? JSON.parse(fs.readFileSync(VI_DICT_FILE, 'utf8')) : {};
  const ipaMap = loadIpaUs();
  const buckets = new Map(PARTICLES.map((p) => [p.id, []]));
  const usedIds = new Set();

  for (const [phrase, data] of Object.entries(raw)) {
    const words = phrase.trim().toLowerCase().split(/\s+/);
    if (words.length < 2 || words.length > 3) continue;
    const particle = words[1];
    if (!PARTICLE_SET.has(particle)) continue;

    const descriptions = Array.isArray(data.descriptions) ? data.descriptions.filter(Boolean) : [];
    const examples = Array.isArray(data.examples) ? data.examples.filter(Boolean) : [];
    const synonyms = Array.isArray(data.synonyms) ? data.synonyms.filter(Boolean) : [];
    const freq = typeof data.frequency === 'number' ? data.frequency : 0;

    if (descriptions.length === 0 || examples.length === 0) continue;

    const id = slugify(phrase);
    if (usedIds.has(id)) continue;
    usedIds.add(id);

    // Prefer concise primary definition and clean example
    const def = descriptions[0].trim();
    const ex = examples[0].trim();
    if (def.length > 220 || ex.length > 220) continue;

    const entry = {
      id,
      w: phrase.trim(),
      p: particle,
      freq,
      def,
      ex,
      syn: synonyms.slice(0, 4),
    };
    const viEntry = viDict[phrase.trim().toLowerCase()];
    if (viEntry?.vi) entry.vi = viEntry.vi;
    const usIpa = composePhraseIpa(phrase.trim(), ipaMap);
    if (usIpa) entry.us = usIpa;

    buckets.get(particle).push(entry);
  }

  // Pick top entries per particle (balanced across all 10 spatial particles -> ~2,000+ total)
  const PER_PARTICLE_CAP = {
    up: 350,
    out: 350,
    off: 260,
    on: 260,
    down: 220,
    in: 220,
    over: 180,
    through: 140,
    back: 180,
    away: 140,
  };

  const selected = [];
  const counts = {};

  for (const particle of PARTICLES) {
    const list = buckets.get(particle.id);
    list.sort((a, b) => b.freq - a.freq || a.w.localeCompare(b.w));
    const cap = PER_PARTICLE_CAP[particle.id] ?? 30;
    const slice = list.slice(0, cap).map(({ freq: _f, ...rest }) => rest);
    counts[particle.id] = slice.length;
    selected.push(...slice);
  }

  const output = {
    generatedAt: new Date().toISOString(),
    total: selected.length,
    particles: PARTICLES.map((p) => ({ ...p, count: counts[p.id] ?? 0 })),
    items: selected,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const json = JSON.stringify(output);
  fs.writeFileSync(OUT_FILE, json, 'utf8');

  console.log(
    `Wrote ${path.relative(ROOT, OUT_FILE)}: ${selected.length} phrasal verbs across ${PARTICLES.length} particles (${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`
  );
  console.log('Distribution:', JSON.stringify(counts));
}

main();
