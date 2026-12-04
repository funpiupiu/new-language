import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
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

// Local LAN Multi-User SQLite Database (gitignored in server-data/)
const SERVER_DATA_DIR = path.resolve(__dirname, 'server-data');
const LEGACY_USERS_FILE = path.join(SERVER_DATA_DIR, 'users.json');
const LEGACY_PROGRESS_DIR = path.join(SERVER_DATA_DIR, 'progress');
const SQLITE_DB_FILE = path.join(SERVER_DATA_DIR, 'new-language.db');

function ensureServerDataDirs() {
  if (!fs.existsSync(SERVER_DATA_DIR)) fs.mkdirSync(SERVER_DATA_DIR, { recursive: true });
}

function initDatabase() {
  ensureServerDataDirs();
  const db = new DatabaseSync(SQLITE_DB_FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_ai_settings (
      user_id TEXT PRIMARY KEY,
      gemini_api_key TEXT NOT NULL DEFAULT '',
      gemini_model TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      user_id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // One-time non-destructive migration from legacy JSON files if present
  if (fs.existsSync(LEGACY_USERS_FILE)) {
    try {
      const legacyUsers = JSON.parse(fs.readFileSync(LEGACY_USERS_FILE, 'utf8'));
      if (Array.isArray(legacyUsers)) {
        const insertUser = db.prepare(
          `INSERT OR IGNORE INTO users (id, username, display_name, salt, password_hash, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        );
        const insertProgress = db.prepare(
          `INSERT OR IGNORE INTO user_progress (user_id, data_json, updated_at)
           VALUES (?, ?, ?)`
        );
        const insertAi = db.prepare(
          `INSERT OR IGNORE INTO user_ai_settings (user_id, gemini_api_key, gemini_model, updated_at)
           VALUES (?, ?, ?, ?)`
        );
        for (const u of legacyUsers) {
          if (!u?.id || !u?.username || !u?.salt || !u?.passwordHash) continue;
          insertUser.run(
            String(u.id),
            String(u.username).toLowerCase(),
            String(u.displayName || u.username),
            String(u.salt),
            String(u.passwordHash),
            String(u.createdAt || new Date().toISOString())
          );
          const safeId = String(u.id).replace(/[^a-zA-Z0-9_-]/g, '');
          const legacyProgressPath = path.join(LEGACY_PROGRESS_DIR, `${safeId}.json`);
          if (fs.existsSync(legacyProgressPath)) {
            try {
              const rawProgress = fs.readFileSync(legacyProgressPath, 'utf8');
              const parsedProgress = JSON.parse(rawProgress);
              const nowIso = new Date().toISOString();
              insertProgress.run(String(u.id), rawProgress, nowIso);
              if (parsedProgress?.aiSettings?.geminiApiKey || parsedProgress?.aiSettings?.geminiModel) {
                insertAi.run(
                  String(u.id),
                  String(parsedProgress.aiSettings.geminiApiKey || '').trim(),
                  String(parsedProgress.aiSettings.geminiModel || GEMINI_MODEL).trim(),
                  nowIso
                );
              }
            } catch {
              // Ignore malformed legacy progress file
            }
          }
        }
      }
    } catch {
      // Ignore malformed legacy users.json
    }
  }

  return db;
}

const db = initDatabase();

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

function getUserAiSettingsFromDb(userId) {
  const row = db
    .prepare(
      `SELECT gemini_api_key, gemini_model, updated_at FROM user_ai_settings WHERE user_id = ?`
    )
    .get(userId);
  if (!row) {
    return { geminiApiKey: '', geminiModel: GEMINI_MODEL, updatedAt: null };
  }
  return {
    geminiApiKey: String(row.gemini_api_key || ''),
    geminiModel: String(row.gemini_model || GEMINI_MODEL),
    updatedAt: row.updated_at ? String(row.updated_at) : null,
  };
}

function upsertUserAiSettingsInDb(userId, geminiApiKey, geminiModel) {
  const nowIso = new Date().toISOString();
  const cleanKey = String(geminiApiKey || '').trim();
  const cleanModel = /^[a-zA-Z0-9._-]{3,80}$/.test(String(geminiModel || '').trim())
    ? String(geminiModel).trim()
    : GEMINI_MODEL;
  db.prepare(
    `INSERT INTO user_ai_settings (user_id, gemini_api_key, gemini_model, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       gemini_api_key = excluded.gemini_api_key,
       gemini_model = excluded.gemini_model,
       updated_at = excluded.updated_at`
  ).run(userId, cleanKey, cleanModel, nowIso);
  return { geminiApiKey: cleanKey, geminiModel: cleanModel, updatedAt: nowIso };
}

function deleteUserAiKeyInDb(userId) {
  const existing = getUserAiSettingsFromDb(userId);
  const nowIso = new Date().toISOString();
  db.prepare(
    `INSERT INTO user_ai_settings (user_id, gemini_api_key, gemini_model, updated_at)
     VALUES (?, '', ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       gemini_api_key = '',
       updated_at = excluded.updated_at`
  ).run(userId, existing.geminiModel || GEMINI_MODEL, nowIso);
  return { geminiApiKey: '', geminiModel: existing.geminiModel || GEMINI_MODEL, updatedAt: nowIso };
}

function getBearerSession(req) {
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.display_name, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);
  if (!row) return null;
  return {
    id: String(row.id),
    username: String(row.username),
    displayName: String(row.display_name),
    createdAt: String(row.created_at),
  };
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

  const existing = db.prepare(`SELECT id FROM users WHERE username = ?`).get(username);
  if (existing) {
    sendJson(res, 409, { ok: false, error: 'Tên đăng nhập này đã tồn tại.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const createdAt = new Date().toISOString();
  const userId = `usr_${crypto.randomBytes(8).toString('hex')}`;
  const cleanDisplayName = displayName.slice(0, 48);

  db.prepare(
    `INSERT INTO users (id, username, display_name, salt, password_hash, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userId, username, cleanDisplayName, salt, hash, createdAt);

  const token = crypto.randomBytes(32).toString('hex');
  db.prepare(`INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)`).run(
    token,
    userId,
    createdAt
  );

  const publicUser = { id: userId, username, displayName: cleanDisplayName, createdAt };
  const aiSettings = getUserAiSettingsFromDb(userId);
  sendJson(res, 201, { ok: true, token, user: publicUser, aiSettings });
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
  const found = db
    .prepare(
      `SELECT id, username, display_name, salt, password_hash, created_at
       FROM users WHERE username = ?`
    )
    .get(username);

  if (!found || !verifyPassword(password, String(found.salt), String(found.password_hash))) {
    sendJson(res, 401, { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  const nowIso = new Date().toISOString();
  db.prepare(`INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)`).run(
    token,
    String(found.id),
    nowIso
  );

  const publicUser = {
    id: String(found.id),
    username: String(found.username),
    displayName: String(found.display_name),
    createdAt: String(found.created_at),
  };
  const aiSettings = getUserAiSettingsFromDb(publicUser.id);
  sendJson(res, 200, { ok: true, token, user: publicUser, aiSettings });
}

async function handleProgressGet(req, res) {
  const session = getBearerSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }
  const row = db
    .prepare(`SELECT data_json FROM user_progress WHERE user_id = ?`)
    .get(session.id);
  const aiSettings = getUserAiSettingsFromDb(session.id);
  if (!row) {
    sendJson(res, 200, { ok: true, data: null, aiSettings });
    return;
  }
  try {
    const data = JSON.parse(String(row.data_json));
    if (aiSettings.geminiApiKey || aiSettings.geminiModel) {
      data.aiSettings = {
        geminiApiKey: aiSettings.geminiApiKey || undefined,
        geminiModel: aiSettings.geminiModel || GEMINI_MODEL,
      };
    }
    sendJson(res, 200, { ok: true, data, aiSettings });
  } catch {
    sendJson(res, 200, { ok: true, data: null, aiSettings });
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
    const payload = body.data ?? body;
    const nowIso = new Date().toISOString();
    db.prepare(
      `INSERT INTO user_progress (user_id, data_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    ).run(session.id, JSON.stringify(payload), nowIso);

    if (payload && typeof payload === 'object' && payload.aiSettings) {
      upsertUserAiSettingsInDb(
        session.id,
        payload.aiSettings.geminiApiKey ?? '',
        payload.aiSettings.geminiModel ?? GEMINI_MODEL
      );
    }

    sendJson(res, 200, { ok: true, savedAt: nowIso });
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad Request' });
  }
}

async function handleAiSettingsGet(req, res) {
  const session = getBearerSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }
  const aiSettings = getUserAiSettingsFromDb(session.id);
  sendJson(res, 200, { ok: true, aiSettings });
}

async function handleAiSettingsPut(req, res) {
  const session = getBearerSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }
  try {
    const body = await readJsonBodyWithLimit(req, 16 * 1024);
    const existing = getUserAiSettingsFromDb(session.id);
    const nextKey =
      body.geminiApiKey !== undefined ? String(body.geminiApiKey || '').trim() : existing.geminiApiKey;
    const nextModel =
      body.geminiModel !== undefined ? String(body.geminiModel || '').trim() : existing.geminiModel;
    const saved = upsertUserAiSettingsInDb(session.id, nextKey, nextModel);
    sendJson(res, 200, { ok: true, aiSettings: saved, savedToDatabase: true });
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad Request' });
  }
}

async function handleAiSettingsDelete(req, res) {
  const session = getBearerSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }
  const updated = deleteUserAiKeyInDb(session.id);
  sendJson(res, 200, { ok: true, aiSettings: updated, deletedFromDatabase: true });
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

  // Hybrid LAN Auth & Per-User SQLite Database Endpoints
  if (pathname === '/api/auth/status' && req.method === 'GET') {
    sendJson(res, 200, { available: true, mode: 'lan-server', database: 'sqlite' });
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
    sendJson(res, 200, { ok: true, user: session, aiSettings: getUserAiSettingsFromDb(session.id) });
    return;
  }
  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    const auth = String(req.headers.authorization || '');
    if (auth.startsWith('Bearer ')) {
      db.prepare(`DELETE FROM sessions WHERE token = ?`).run(auth.slice(7).trim());
    }
    sendJson(res, 200, { ok: true });
    return;
  }
  if (pathname === '/api/user/ai-settings' && req.method === 'GET') {
    void handleAiSettingsGet(req, res);
    return;
  }
  if (pathname === '/api/user/ai-settings' && req.method === 'PUT') {
    void handleAiSettingsPut(req, res);
    return;
  }
  if (pathname === '/api/user/ai-settings' && req.method === 'DELETE') {
    void handleAiSettingsDelete(req, res);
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
