import {
  PersistedAppDataSchema,
  type AiAccountSettings,
  type PersistedAppData,
} from '@core/domain/types';
import {
  CURRENT_SCHEMA_VERSION,
  STORAGE_KEY,
  createDefaultAppData,
  migratePersistedData,
} from '@core/repositories/localStorageRepo';

export type AuthBackendMode = 'lan-server' | 'local-browser';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  createdAt: string;
}

interface StoredSession {
  user: AuthUser;
  token?: string;
  mode: AuthBackendMode;
}

interface LocalUserRecord extends AuthUser {
  salt: string;
  passwordHash: string;
}

const LOCAL_USERS_KEY = 'nl:v1:local-users';
const ACTIVE_SESSION_KEY = 'nl:v1:active-session';
const USER_STATE_PREFIX = 'nl:v1:user-state:';

let backendChecked = false;
let backendMode: AuthBackendMode = 'local-browser';

export function resetAuthBackendCache(): void {
  backendChecked = false;
  backendMode = 'local-browser';
}

export async function detectAuthBackendMode(): Promise<AuthBackendMode> {
  if (backendChecked) return backendMode;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    backendChecked = true;
    backendMode = 'local-browser';
    return backendMode;
  }
  try {
    const res = await fetch('/api/auth/status', { method: 'GET' });
    if (res.ok) {
      const json = (await res.json()) as { available?: boolean };
      backendMode = json.available ? 'lan-server' : 'local-browser';
    } else {
      backendMode = 'local-browser';
    }
  } catch {
    backendMode = 'local-browser';
  }
  backendChecked = true;
  return backendMode;
}

export function getActiveSession(): StoredSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed?.user?.id || !parsed?.user?.username) return null;
    return parsed;
  } catch {
    return null;
  }
}

function setActiveSession(session: StoredSession | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
  } else {
    window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  }
}

function getLocalUsers(): LocalUserRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users: LocalUserRecord[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

async function hashLocalPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const bytes = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fall through to deterministic fallback in insecure contexts
    }
  }
  // Deterministic salted fallback for non-HTTPS LAN / older WebViews
  let h1 = 0xdeadbeef ^ salt.length;
  let h2 = 0x41c6ce57 ^ password.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function randomHex(len = 16): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(len / 2);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return Math.random().toString(16).slice(2).padEnd(len, '0').slice(0, len);
}

export function getStorageKeyForUser(userId: string | null): string {
  return userId ? `${USER_STATE_PREFIX}${userId}` : STORAGE_KEY;
}

function parsePersistedJson(raw: string | null): PersistedAppData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const res = PersistedAppDataSchema.safeParse(parsed);
    if (res.success) {
      return migratePersistedData(res.data);
    }
  } catch {
    // Ignore corrupted data
  }
  return null;
}

export async function loadProgressForSession(session: StoredSession | null): Promise<PersistedAppData> {
  if (typeof window === 'undefined') return createDefaultAppData();

  if (!session) {
    const guest = parsePersistedJson(window.localStorage.getItem(STORAGE_KEY));
    return guest ?? createDefaultAppData();
  }

  const localKey = getStorageKeyForUser(session.user.id);
  const localData = parsePersistedJson(window.localStorage.getItem(localKey));

  // If connected to LAN server, fetch authoritative remote progress
  if (session.mode === 'lan-server' && session.token) {
    try {
      const res = await fetch('/api/user/progress', {
        method: 'GET',
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.ok) {
        const json = (await res.json()) as {
          ok?: boolean;
          data?: unknown;
          aiSettings?: AiAccountSettings;
        };
        if (json.ok && json.data) {
          const parsed = PersistedAppDataSchema.safeParse(json.data);
          if (parsed.success) {
            const migrated = migratePersistedData(parsed.data);
            if (json.aiSettings) {
              migrated.aiSettings = {
                geminiApiKey: json.aiSettings.geminiApiKey || undefined,
                geminiModel: json.aiSettings.geminiModel || migrated.aiSettings?.geminiModel,
              };
            }
            // Mirror locally
            window.localStorage.setItem(localKey, JSON.stringify(migrated));
            return migrated;
          }
        }
        if (json.ok && json.aiSettings) {
          const base = localData ?? createDefaultAppData();
          base.aiSettings = {
            geminiApiKey: json.aiSettings.geminiApiKey || undefined,
            geminiModel: json.aiSettings.geminiModel || base.aiSettings?.geminiModel,
          };
          window.localStorage.setItem(localKey, JSON.stringify(base));
          return base;
        }
      }
    } catch {
      // Fallback to local mirror if server temporarily unreachable
    }
  }

  return localData ?? createDefaultAppData();
}

export async function saveProgressForSession(
  session: StoredSession | null,
  data: PersistedAppData
): Promise<{ ok: boolean; warning?: string }> {
  if (typeof window === 'undefined') return { ok: true };
  const envelope: PersistedAppData = {
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  };

  const localKey = getStorageKeyForUser(session?.user.id ?? null);
  try {
    window.localStorage.setItem(localKey, JSON.stringify(envelope));
  } catch {
    return {
      ok: false,
      warning: 'Không thể lưu tiến trình vào bộ nhớ trình duyệt (localStorage có thể đã đầy).',
    };
  }

  if (session?.mode === 'lan-server' && session.token) {
    try {
      await fetch('/api/user/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ data: envelope }),
      });
    } catch {
      // Local copy is already saved safely
    }
  }

  return { ok: true };
}

export async function saveAccountAiSettingsToDb(
  session: StoredSession | null,
  aiSettings: AiAccountSettings
): Promise<{ ok: boolean; savedToDatabase: boolean }> {
  if (!session || session.mode !== 'lan-server' || !session.token) {
    return { ok: true, savedToDatabase: false };
  }
  try {
    const res = await fetch('/api/user/ai-settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({
        geminiApiKey: aiSettings.geminiApiKey ?? '',
        geminiModel: aiSettings.geminiModel ?? '',
      }),
    });
    if (!res.ok) return { ok: false, savedToDatabase: false };
    return { ok: true, savedToDatabase: true };
  } catch {
    return { ok: false, savedToDatabase: false };
  }
}

export async function deleteAccountAiKeyFromDb(
  session: StoredSession | null
): Promise<{ ok: boolean; deletedFromDatabase: boolean }> {
  if (!session || session.mode !== 'lan-server' || !session.token) {
    return { ok: true, deletedFromDatabase: false };
  }
  try {
    const res = await fetch('/api/user/ai-settings', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
    });
    if (!res.ok) return { ok: false, deletedFromDatabase: false };
    return { ok: true, deletedFromDatabase: true };
  } catch {
    return { ok: false, deletedFromDatabase: false };
  }
}

export async function registerAccountService(args: {
  username: string;
  displayName: string;
  password: string;
}): Promise<{ ok: true; session: StoredSession } | { ok: false; error: string }> {
  const username = args.username.trim().toLowerCase();
  const displayName = args.displayName.trim() || username;
  const password = args.password;

  if (!/^[a-z0-9._@-]{3,40}$/.test(username)) {
    return { ok: false, error: 'Tên đăng nhập gồm 3–40 ký tự (chữ thường, số, ., _, -, @).' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' };
  }

  const mode = await detectAuthBackendMode();
  if (mode === 'lan-server') {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, displayName, password }),
      });
      const json = (await res.json()) as { ok?: boolean; token?: string; user?: AuthUser; error?: string };
      if (!res.ok || !json.ok || !json.user || !json.token) {
        return { ok: false, error: json.error || 'Không thể đăng ký tài khoản.' };
      }
      const session: StoredSession = { user: json.user, token: json.token, mode: 'lan-server' };
      setActiveSession(session);
      return { ok: true, session };
    } catch {
      return { ok: false, error: 'Không thể kết nối máy chủ đăng ký.' };
    }
  }

  // Local multi-account fallback (GitHub Pages)
  const users = getLocalUsers();
  if (users.some((u) => u.username === username)) {
    return { ok: false, error: 'Tên đăng nhập này đã tồn tại trên trình duyệt.' };
  }
  const salt = randomHex(16);
  const passwordHash = await hashLocalPassword(password, salt);
  const record: LocalUserRecord = {
    id: `usr_${randomHex(12)}`,
    username,
    displayName: displayName.slice(0, 48),
    createdAt: new Date().toISOString(),
    salt,
    passwordHash,
  };
  users.push(record);
  saveLocalUsers(users);

  const session: StoredSession = {
    user: {
      id: record.id,
      username: record.username,
      displayName: record.displayName,
      createdAt: record.createdAt,
    },
    mode: 'local-browser',
  };
  setActiveSession(session);
  return { ok: true, session };
}

export async function loginAccountService(args: {
  username: string;
  password: string;
}): Promise<{ ok: true; session: StoredSession } | { ok: false; error: string }> {
  const username = args.username.trim().toLowerCase();
  const password = args.password;
  if (!username || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' };
  }

  const mode = await detectAuthBackendMode();
  if (mode === 'lan-server') {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json()) as { ok?: boolean; token?: string; user?: AuthUser; error?: string };
      if (!res.ok || !json.ok || !json.user || !json.token) {
        return { ok: false, error: json.error || 'Sai tên đăng nhập hoặc mật khẩu.' };
      }
      const session: StoredSession = { user: json.user, token: json.token, mode: 'lan-server' };
      setActiveSession(session);
      return { ok: true, session };
    } catch {
      return { ok: false, error: 'Không thể kết nối máy chủ đăng nhập.' };
    }
  }

  // Local multi-account fallback
  const users = getLocalUsers();
  const found = users.find((u) => u.username === username);
  if (!found) {
    return { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' };
  }
  const hash = await hashLocalPassword(password, found.salt);
  if (hash !== found.passwordHash) {
    return { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' };
  }

  const session: StoredSession = {
    user: {
      id: found.id,
      username: found.username,
      displayName: found.displayName,
      createdAt: found.createdAt,
    },
    mode: 'local-browser',
  };
  setActiveSession(session);
  return { ok: true, session };
}

export async function logoutAccountService(): Promise<void> {
  const session = getActiveSession();
  if (session?.mode === 'lan-server' && session.token) {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.token}` },
      });
    } catch {
      // Ignore network error on logout
    }
  }
  setActiveSession(null);
}

export function updateLocalDisplayName(newName: string): AuthUser | null {
  const clean = newName.trim().slice(0, 48);
  const session = getActiveSession();
  if (!session || !clean) return null;

  const updatedUser: AuthUser = { ...session.user, displayName: clean };
  setActiveSession({ ...session, user: updatedUser });

  if (session.mode === 'local-browser') {
    const users = getLocalUsers().map((u) =>
      u.id === updatedUser.id ? { ...u, displayName: clean } : u
    );
    saveLocalUsers(users);
  }
  return updatedUser;
}
