#!/usr/bin/env node
/**
 * Compiles 880+ AllenAI SciQ science questions with explanations into
 * public/data/en/sciq-quiz-bank.json for dynamic 10-question practice exams.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SOURCE_FILE = path.join(ROOT, 'corpora', 'english', '05_science_knowledge', 'sciq-science-qa.jsonl');
const OUT_FILE = path.join(ROOT, 'public', 'data', 'en', 'sciq-quiz-bank.json');

function classifyCategory(q, exp) {
  const text = `${q} ${exp}`.toLowerCase();
  if (/(cell|dna|gene|protein|organ|plant|animal|bacteria|virus|blood|brain|evolution|species)/.test(text)) {
    return 'Biology';
  }
  if (/(atom|molecule|element|acid|base|chemical|reaction|electron|proton|ion|oxygen|carbon|hydrogen)/.test(text)) {
    return 'Chemistry';
  }
  if (/(force|energy|wave|light|gravity|velocity|mass|electric|magnetic|heat|temperature|motion|quantum)/.test(text)) {
    return 'Physics';
  }
  if (/(earth|planet|star|sun|moon|galaxy|rock|volcano|earthquake|ocean|atmosphere|climate|weather)/.test(text)) {
    return 'Earth & Space';
  }
  return 'General Science';
}

function simpleHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function main() {
  if (!fs.existsSync(SOURCE_FILE)) {
    throw new Error(`Missing ${SOURCE_FILE}. Run "npm run corpora:fetch" first.`);
  }

  const lines = fs.readFileSync(SOURCE_FILE, 'utf8').split(/\r?\n/).filter(Boolean);
  const items = [];
  const catCounts = {};

  for (let i = 0; i < lines.length; i++) {
    let row;
    try {
      row = JSON.parse(lines[i]);
    } catch {
      continue;
    }

    const q = String(row.question ?? '').trim();
    const correct = String(row.correct_answer ?? '').trim();
    const distractors = Array.isArray(row.distractors) ? row.distractors.map((d) => String(d).trim()).filter(Boolean) : [];
    const exp = String(row.support ?? '').replace(/\s+/g, ' ').trim();

    if (!q || !correct || distractors.length < 2 || exp.length < 30) continue;
    if (exp.length > 800) continue;

    const allOpts = Array.from(new Set([correct, ...distractors])).slice(0, 4);
    if (allOpts.length < 3) continue;

    // Deterministic rotation based on question hash
    const shift = simpleHash(q) % allOpts.length;
    const opts = [...allOpts.slice(shift), ...allOpts.slice(0, shift)];
    const ans = opts.indexOf(correct);
    if (ans === -1) continue;

    const cat = classifyCategory(q, exp);
    catCounts[cat] = (catCounts[cat] ?? 0) + 1;

    items.push({
      id: `sciq_${items.length + 1}`,
      cat,
      q,
      opts,
      ans,
      exp,
    });
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const payload = {
    generatedAt: new Date().toISOString(),
    total: items.length,
    categories: catCounts,
    items,
  };
  const json = JSON.stringify(payload);
  fs.writeFileSync(OUT_FILE, json, 'utf8');
  console.log(`Wrote ${path.relative(ROOT, OUT_FILE)}: ${items.length} questions (${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`);
  console.log('Categories:', JSON.stringify(catCounts));
}

main();
