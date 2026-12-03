#!/usr/bin/env node
/**
 * Harvests ~100 multi-domain real-world knowledge articles from Simple English Wikipedia
 * (CC BY-SA 4.0) across 6 domains, auto-grades CEFR level, auto-links tokens to
 * our 8,648-word A1-C2 lexicon, and outputs 6 lazy-loadable domain shards + index.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data', 'en');

const DOMAINS = [
  {
    slug: 'science',
    labelVi: 'Khoa học & Vật lý',
    introVi: 'Kiến thức nền tảng về vật lý, hóa học, thiên văn và các quy luật tự nhiên.',
    titles: [
      'Electricity', 'Magnetism', 'Gravity', 'Light', 'Sound',
      'Atom', 'Molecule', 'Energy', 'Solar System', 'Galaxy',
      'Black hole', 'Photosynthesis', 'Water cycle', 'Climate change', 'Volcano',
      'Earthquake', 'Ocean', 'Atmosphere of Earth', 'Laser', 'Nuclear fusion',
    ],
  },
  {
    slug: 'health',
    labelVi: 'Cơ thể & Sức khỏe',
    introVi: 'Hiểu cơ chế hoạt động của cơ thể người, giấc ngủ, dinh dưỡng và miễn dịch.',
    titles: [
      'Human brain', 'Immune system', 'Sleep', 'Nutrition', 'Exercise',
      'Vitamin', 'Vaccine', 'Antibiotic', 'Heart', 'Lung',
      'Digestion', 'DNA', 'Cell (biology)', 'Bacteria', 'Virus',
      'Fever', 'Stress (biology)', 'Caffeine',
    ],
  },
  {
    slug: 'tech',
    labelVi: 'Công nghệ & AI',
    introVi: 'Cách Internet, máy tính, trí tuệ nhân tạo và năng lượng sạch vận hành.',
    titles: [
      'Artificial intelligence', 'Machine learning', 'Internet', 'Computer', 'Algorithm',
      'Database', 'Cryptography', 'Cloud computing', 'Robotics', 'Solar cell',
      'Battery (electricity)', 'Smartphone', 'Global Positioning System', 'Semiconductor',
      'Quantum computing', 'Virtual reality',
    ],
  },
  {
    slug: 'psychology',
    labelVi: 'Tâm lý & Tư duy',
    introVi: 'Khám phá trí nhớ, cảm xúc, thói quen, sự chú ý và cách ra quyết định.',
    titles: [
      'Psychology', 'Memory', 'Emotion', 'Learning', 'Habit',
      'Motivation', 'Attention', 'Perception', 'Creativity', 'Decision-making',
      'Cognitive bias', 'Empathy', 'Dream', 'Consciousness', 'Language',
      'Intelligence',
    ],
  },
  {
    slug: 'economics',
    labelVi: 'Kinh tế & Xã hội',
    introVi: 'Các khái niệm kinh tế đời sống: lạm phát, cung cầu, thương mại và đô thị.',
    titles: [
      'Economics', 'Supply and demand', 'Inflation', 'Money', 'Bank',
      'Investment', 'Trade', 'Globalization', 'Tax', 'Democracy',
      'Education', 'Urbanization', 'Agriculture', 'Renewable energy', 'Sustainability',
    ],
  },
  {
    slug: 'history',
    labelVi: 'Lịch sử & Văn hóa',
    introVi: 'Những bước ngoặt văn minh nhân loại từ chữ viết, in ấn đến khám phá vũ trụ.',
    titles: [
      'Industrial Revolution', 'Renaissance', 'Printing press', 'Writing', 'Silk Road',
      'Ancient Egypt', 'Ancient Greece', 'Roman Empire', 'Scientific Revolution', 'Space Race',
      'Steam engine', 'Compass', 'Paper', 'Music', 'Architecture',
    ],
  },
];

const LEVEL_WEIGHT = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };

function loadLexiconLookup() {
  const byWord = new Map();
  for (const lvl of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) {
    const file = path.join(DATA_DIR, `lexicon-${lvl}.json`);
    if (!fs.existsSync(file)) continue;
    const entries = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const e of entries) {
      const key = e.w.toLowerCase();
      if (!byWord.has(key)) {
        byWord.set(key, { id: e.id, ipa: e.us, lvl: e.lvl });
      }
    }
  }
  return byWord;
}

const STOP_WORDS = new Set([
  'the', 'and', 'that', 'this', 'with', 'from', 'they', 'them', 'into', 'when',
  'what', 'which', 'where', 'while', 'your', 'their', 'there', 'these', 'those',
  'have', 'has', 'had', 'were', 'been', 'will', 'would', 'could', 'should',
  'also', 'very', 'more', 'most', 'some', 'such', 'only', 'than', 'then',
  'over', 'each', 'much', 'many', 'make', 'made', 'like', 'just', 'about',
]);

function tokenizeParagraph(fullText, lexiconLookup) {
  const rawTokens = fullText.match(/[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*|[^\sA-Za-z0-9]+/g) || [];
  const linked = new Set();
  let rankSum = 0;
  let rankCount = 0;

  const segments = rawTokens.map((tok) => {
    if (!/[A-Za-z0-9]/.test(tok)) {
      return { text: tok, isPunctuation: true };
    }
    const lower = tok.toLowerCase().replace(/’/g, "'");
    if (lower.length >= 4 && !STOP_WORDS.has(lower)) {
      const candidates = [
        lower,
        lower.endsWith('ies') ? lower.slice(0, -3) + 'y' : null,
        lower.endsWith('es') ? lower.slice(0, -2) : null,
        lower.endsWith('s') ? lower.slice(0, -1) : null,
        lower.endsWith('ed') ? lower.slice(0, -2) : null,
        lower.endsWith('ing') ? lower.slice(0, -3) : null,
      ].filter(Boolean);

      for (const cand of candidates) {
        const match = lexiconLookup.get(cand);
        if (match) {
          rankSum += LEVEL_WEIGHT[match.lvl] ?? 3;
          rankCount++;
          const isFirst = !linked.has(match.id);
          linked.add(match.id);
          const seg = { text: tok, vocabId: match.id };
          if (match.ipa && isFirst) seg.ipa = match.ipa;
          return seg;
        }
      }
    }
    return { text: tok };
  });

  return { segments, rankSum, rankCount };
}

function cleanWikiExtract(extract) {
  if (!extract) return [];
  const lines = extract.split(/\r?\n/);
  const paragraphs = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('==') || line.startsWith('*') || line.startsWith('|')) continue;
    if (line.length < 70) continue;
    paragraphs.push(line);
    if (paragraphs.length >= 4) break;
  }
  return paragraphs;
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function fetchWikiSingle(title) {
  const params = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'extracts',
    explaintext: '1',
    redirects: '1',
    format: 'json',
  });
  const url = `https://simple.wikipedia.org/w/api.php?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'NewLanguageEducationalHarvester/1.0 (https://github.com/funpiupiu/new-language)',
    },
  });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = data?.query?.pages ?? {};
  const found = Object.values(pages).find((p) => p && !p.missing && p.extract);
  return found ?? null;
}

async function fetchWikiBatch(titles) {
  const results = await Promise.all(titles.map((t) => fetchWikiSingle(t).catch(() => null)));
  return results.filter(Boolean);
}

async function main() {
  const lexiconLookup = loadLexiconLookup();
  console.log(`Loaded ${lexiconLookup.size} lexicon entries for knowledge auto-linking.`);

  const domainMeta = [];
  let totalArticles = 0;

  for (const domain of DOMAINS) {
    const pages = [];
    for (let i = 0; i < domain.titles.length; i += 10) {
      const batch = domain.titles.slice(i, i + 10);
      const fetched = await fetchWikiBatch(batch);
      pages.push(...fetched);
    }

    const articles = [];
    const seenIds = new Set();

    for (let idx = 0; idx < pages.length; idx++) {
      const page = pages[idx];
      const paras = cleanWikiExtract(page.extract);
      if (paras.length < 2) continue;

      const joinedWordCount = paras.join(' ').split(/\s+/).filter(Boolean).length;
      if (joinedWordCount < 80) continue;

      const id = `en-kb-${domain.slug}-${slugify(page.title)}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      let totalRank = 0;
      let totalRankedWords = 0;

      const paragraphs = paras.map((fullText, pIdx) => {
        const { segments, rankSum, rankCount } = tokenizeParagraph(fullText, lexiconLookup);
        totalRank += rankSum;
        totalRankedWords += rankCount;
        return {
          id: `p${pIdx + 1}`,
          fullText,
          translationVi: '',
          segments,
        };
      });

      const avgRank = totalRankedWords > 0 ? totalRank / totalRankedWords : 2.5;
      const cefr =
        avgRank < 2.1 ? 'CEFR A2' : avgRank < 2.6 ? 'CEFR B1' : avgRank < 3.1 ? 'CEFR B2' : 'CEFR C1';

      articles.push({
        id,
        code: `${domain.slug.toUpperCase().slice(0, 3)}-${articles.length + 1} · ${cefr.replace('CEFR ', '')}`,
        levelCode: cefr,
        titleEn: page.title,
        titleVi: `${domain.labelVi} · ${page.title}`,
        topic: domain.labelVi,
        estimatedMinutes: Math.max(2, Math.round(joinedWordCount / 85)),
        wordCount: joinedWordCount,
        knownCoveragePercent: avgRank < 2.5 ? 92 : 86,
        recommendedAfter: `${domain.labelVi} · Simple English Wikipedia`,
        introVi: domain.introVi,
        paragraphs,
        focusNotes: [],
      });
    }

    const outFile = path.join(DATA_DIR, `readings-domain-${domain.slug}.json`);
    const json = JSON.stringify(articles);
    fs.writeFileSync(outFile, json, 'utf8');

    totalArticles += articles.length;
    domainMeta.push({
      slug: domain.slug,
      labelVi: domain.labelVi,
      count: articles.length,
    });
    console.log(
      `  Wrote ${path.relative(ROOT, outFile)}: ${articles.length} articles (${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`
    );
  }

  const indexFile = path.join(DATA_DIR, 'readings-knowledge-index.json');
  fs.writeFileSync(
    indexFile,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      totalArticles,
      domains: domainMeta,
    }, null, 2),
    'utf8'
  );
  console.log(`Wrote ${path.relative(ROOT, indexFile)} (Total: ${totalArticles} multi-domain articles)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
