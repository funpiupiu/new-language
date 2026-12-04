import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');
const PORT = Number(process.env.PORT || 3003);
const HOST = process.env.HOST || '0.0.0.0';

// Load local .env if present (never overrides existing process.env)
const ENV_FILE = path.join(__dirname, '.env');
if (fs.existsSync(ENV_FILE)) {
  try {
    const rawEnv = fs.readFileSync(ENV_FILE, 'utf8');
    for (const line of rawEnv.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore malformed .env
  }
}

const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
const MAX_AI_BODY_BYTES = 64 * 1024;
const MAX_PROGRESS_BODY_BYTES = 2 * 1024 * 1024; // 2 MB max user progress JSON

// Local LAN Multi-User Storage (gitignored in server-data/)
const SERVER_DATA_DIR = path.resolve(__dirname, 'server-data');
const USERS_FILE = path.join(SERVER_DATA_DIR, 'users.json');
const PROGRESS_DIR = path.join(SERVER_DATA_DIR, 'progress');
const SESSIONS = new Map(); // token -> { userId, username, displayName, createdAt }

function ensureServerDataDirs() {
  if (!fs.existsSync(SERVER_DATA_DIR)) fs.mkdirSync(SERVER_DATA_DIR, { recursive: true });
  if (!fs.existsSync(PROGRESS_DIR)) fs.mkdirSync(PROGRESS_DIR, { recursive: true });
}

function loadUsersDb() {
  ensureServerDataDirs();
  if (!fs.existsSync(USERS_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsersDb(users) {
  ensureServerDataDirs();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function getBearerSession(req) {
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return SESSIONS.get(token) || null;
}

function progressPathForUser(userId) {
  const safeId = String(userId).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(PROGRESS_DIR, `${safeId}.json`);
}

function readJsonBodyWithLimit(req, limitBytes = MAX_AI_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleAuthRegister(req, res) {
  let body;
  try {
    body = await readJsonBodyWithLimit(req, 16 * 1024);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad Request' });
    return;
  }

  const username = String(body.username || '').trim().toLowerCase();
  const displayName = String(body.displayName || '').trim() || username;
  const password = String(body.password || '');

  if (!/^[a-z0-9._@-]{3,40}$/.test(username)) {
    sendJson(res, 400, { ok: false, error: 'Tên đăng nhập gồm 3–40 ký tự (chữ thường, số, ., _, -, @).' });
    return;
  }
  if (password.length < 6) {
    sendJson(res, 400, { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' });
    return;
  }

  const users = loadUsersDb();
  if (users.some((u) => u.username === username)) {
    sendJson(res, 409, { ok: false, error: 'Tên đăng nhập này đã tồn tại.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const user = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    username,
    displayName: displayName.slice(0, 48),
    salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsersDb(users);

  const token = crypto.randomBytes(32).toString('hex');
  const publicUser = { id: user.id, username: user.username, displayName: user.displayName, createdAt: user.createdAt };
  SESSIONS.set(token, publicUser);
  sendJson(res, 201, { ok: true, token, user: publicUser });
}

async function handleAuthLogin(req, res) {
  let body;
  try {
    body = await readJsonBodyWithLimit(req, 16 * 1024);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad Request' });
    return;
  }

  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');
  const users = loadUsersDb();
  const found = users.find((u) => u.username === username);

  if (!found || !verifyPassword(password, found.salt, found.passwordHash)) {
    sendJson(res, 401, { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  const publicUser = { id: found.id, username: found.username, displayName: found.displayName, createdAt: found.createdAt };
  SESSIONS.set(token, publicUser);
  sendJson(res, 200, { ok: true, token, user: publicUser });
}

async function handleProgressGet(req, res) {
  const session = getBearerSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }
  const filePath = progressPathForUser(session.id);
  if (!fs.existsSync(filePath)) {
    sendJson(res, 200, { ok: true, data: null });
    return;
  }
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    sendJson(res, 200, { ok: true, data });
  } catch {
    sendJson(res, 200, { ok: true, data: null });
  }
}

async function handleProgressPut(req, res) {
  const session = getBearerSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }
  try {
    const body = await readJsonBodyWithLimit(req, MAX_PROGRESS_BODY_BYTES);
    ensureServerDataDirs();
    fs.writeFileSync(progressPathForUser(session.id), JSON.stringify(body.data ?? body), 'utf8');
    sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad Request' });
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_AI_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const EXCLUDED_MODEL_PATTERN =
  /(?:image|imagen|veo|video|tts|native-audio|live|embedding|aqa|robotics|computer-use|deep-research|vision|bisect|tuning|customtools)/i;

function isChatAndVoiceGeminiModel(id, methods) {
  if (!id.startsWith('gemini-')) return false;
  if (Array.isArray(methods) && !methods.includes('generateContent')) return false;
  if (EXCLUDED_MODEL_PATTERN.test(id)) return false;
  return true;
}

function parseGeminiModelsPayload(data) {
  const raw = Array.isArray(data?.models) ? data.models : [];
  return raw
    .filter((m) => {
      const id = String(m?.name || '').replace(/^models\//, '').trim();
      const methods = Array.isArray(m?.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
      return isChatAndVoiceGeminiModel(id, methods);
    })
    .map((m) => ({
      id: String(m.name).replace(/^models\//, ''),
      displayName: String(m.displayName || String(m.name).replace(/^models\//, '')),
      description: String(m.description || ''),
      inputTokenLimit: typeof m.inputTokenLimit === 'number' ? m.inputTokenLimit : undefined,
      outputTokenLimit: typeof m.outputTokenLimit === 'number' ? m.outputTokenLimit : undefined,
    }));
}

async function handleAiModels(_req, res) {
  if (!GEMINI_API_KEY) {
    sendJson(res, 503, { ok: false, error: 'Server LAN chưa cấu hình GEMINI_API_KEY trong file .env.' });
    return;
  }
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(GEMINI_API_KEY)}&pageSize=100`;
    const upstream = await fetch(endpoint, { method: 'GET' });
    const data = await upstream.json();
    if (!upstream.ok) {
      const msg = data?.error?.message || `Gemini API HTTP ${upstream.status}`;
      sendJson(res, upstream.status, { ok: false, error: msg });
      return;
    }
    sendJson(res, 200, { ok: true, models: parseGeminiModelsPayload(data) });
  } catch {
    sendJson(res, 502, { ok: false, error: 'Không thể tải danh sách model từ Gemini API.' });
  }
}

async function handleAiGenerate(req, res) {
  if (!GEMINI_API_KEY) {
    sendJson(res, 503, { ok: false, error: 'Server LAN chưa cấu hình GEMINI_API_KEY trong file .env.' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad Request' });
    return;
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const systemInstruction = typeof body.systemInstruction === 'string' ? body.systemInstruction.trim() : '';
  const responseMimeType = typeof body.responseMimeType === 'string' ? body.responseMimeType : undefined;
  const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
  const activeModel = /^[a-zA-Z0-9._-]{3,80}$/.test(requestedModel) ? requestedModel : GEMINI_MODEL;

  if (!prompt) {
    sendJson(res, 400, { ok: false, error: 'Missing prompt' });
    return;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
    generationConfig: {
      temperature: 0.4,
      ...(responseMimeType ? { responseMimeType } : {}),
    },
  };

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const msg = data?.error?.message || `Gemini API HTTP ${upstream.status}`;
      sendJson(res, upstream.status, { ok: false, error: msg });
      return;
    }
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p?.text || '')
        .join('')
        .trim() || '';
    sendJson(res, 200, { ok: true, text, model: activeModel });
  } catch {
    sendJson(res, 502, { ok: false, error: 'Không thể kết nối tới Gemini API từ máy chủ LAN.' });
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.opus': 'audio/ogg',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg']);

function getLanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const [name, list] of Object.entries(interfaces)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal && !iface.address.startsWith('169.254.')) {
        urls.push({ name, url: `http://${iface.address}:${port}` });
      }
    }
  }
  return urls;
}

function sendFile(req, res, filePath, isIndex = false) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = isIndex
    ? 'no-cache, no-store, must-revalidate'
    : filePath.includes(`${path.sep}assets${path.sep}`)
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=3600';

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const shouldGzip = COMPRESSIBLE.has(ext) && acceptEncoding.includes('gzip');

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }

    const headers = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    };

    if (shouldGzip) {
      zlib.gzip(content, (zErr, compressed) => {
        if (zErr) {
          res.writeHead(200, headers);
          res.end(content);
          return;
        }
        res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
        res.end(compressed);
      });
    } else {
      res.writeHead(200, headers);
      res.end(content);
    }
  });
}

if (!fs.existsSync(INDEX_HTML)) {
  console.error('[New Language] dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname = '/';
  try {
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  // Hybrid LAN Auth & Per-User Progress Sync Endpoints
  if (pathname === '/api/auth/status' && req.method === 'GET') {
    sendJson(res, 200, { available: true, mode: 'lan-server' });
    return;
  }
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    void handleAuthRegister(req, res);
    return;
  }
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    void handleAuthLogin(req, res);
    return;
  }
  if (pathname === '/api/auth/me' && req.method === 'GET') {
    const session = getBearerSession(req);
    if (!session) {
      sendJson(res, 401, { ok: false, error: 'Unauthorized' });
      return;
    }
    sendJson(res, 200, { ok: true, user: session });
    return;
  }
  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    const auth = String(req.headers.authorization || '');
    if (auth.startsWith('Bearer ')) SESSIONS.delete(auth.slice(7).trim());
    sendJson(res, 200, { ok: true });
    return;
  }
  if (pathname === '/api/user/progress' && req.method === 'GET') {
    void handleProgressGet(req, res);
    return;
  }
  if (pathname === '/api/user/progress' && req.method === 'PUT') {
    void handleProgressPut(req, res);
    return;
  }

  // Hybrid LAN Gemini AI Proxy Endpoints
  if (pathname === '/api/ai/status' && req.method === 'GET') {
    sendJson(res, 200, { available: Boolean(GEMINI_API_KEY), model: GEMINI_MODEL });
    return;
  }
  if (pathname === '/api/ai/models' && req.method === 'GET') {
    void handleAiModels(req, res);
    return;
  }
  if (pathname === '/api/ai/generate' && req.method === 'POST') {
    void handleAiGenerate(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  // Prevent path traversal
  const candidate = path.resolve(DIST_DIR, `.${pathname}`);
  if (!candidate.startsWith(DIST_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(candidate, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(req, res, candidate, candidate === INDEX_HTML);
      return;
    }

    // SPA client-side routing fallback (/lessons, /reader, /exam, /review, /foundations)
    sendFile(req, res, INDEX_HTML, true);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`\n[New Language] Production Internal Server running on ${HOST}:${PORT}`);
  console.log(`  Local:     http://localhost:${PORT}`);
  for (const item of getLanUrls(PORT)) {
    console.log(`  ${item.name.padEnd(10)} ${item.url}`);
  }
  console.log('');
});
