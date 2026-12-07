export const GEMINI_KEY_STORAGE = 'nl:v1:gemini-api-key';
export const GEMINI_MODEL_STORAGE = 'nl:v1:gemini-model';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export type AiConnectionMode = 'byok' | 'lan-proxy' | 'none';

export interface GeminiModelOption {
  id: string;
  displayName: string;
  description?: string;
  inputTokenLimit?: number;
  outputTokenLimit?: number;
}

export const FALLBACK_GEMINI_MODELS: GeminiModelOption[] = [
  {
    id: 'gemini-2.5-flash',
    displayName: 'Gemini 2.5 Flash (Khuyên dùng)',
    description: 'Nhanh, thông minh, tiết kiệm hạn mức miễn phí cho hội thoại & chấm nói.',
  },
  {
    id: 'gemini-2.5-pro',
    displayName: 'Gemini 2.5 Pro',
    description: 'Phân tích ngữ pháp, diễn đạt chuyên sâu và viết lại câu ở trình độ C1.',
  },
  {
    id: 'gemini-2.0-flash',
    displayName: 'Gemini 2.0 Flash',
    description: 'Phản hồi tốc độ cao cho luyện tập nhập vai ngắn.',
  },
  {
    id: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    description: 'Ổn định, tương thích rộng với mọi gói tài khoản cũ.',
  },
];

export interface SpeechEvaluationResult {
  bandEstimate: string;
  naturalnessScore: number;
  strengthsVi: string;
  corrections: Array<{
    original: string;
    better: string;
    reasonVi: string;
  }>;
  upgradedVersionEn: string;
  upgradedVersionVi: string;
}

export interface RoleplayAiTurnResult {
  partnerReplyEn: string;
  partnerReplyVi: string;
  quickFeedbackVi: string;
  nativeUpgradeEn: string;
}

export type AiTutorMode = 'free_chat' | 'sentence_coach' | 'grammar_tutor' | 'work_interview';

export interface AiTutorReply {
  replyTarget: string;
  replyVi: string;
  coachTipVi?: string;
  betterPhrasing?: string;
  followUpPrompt?: string;
}

export interface DictionarySentenceFeedback {
  isCorrectUsage: boolean;
  score: number;
  verdictVi: string;
  naturalUpgradeEn: string;
  naturalUpgradeVi: string;
  collocations: string[];
  usedAi: boolean;
}

let lanProxyChecked = false;
let lanProxyAvailable = false;
let activeAccountId: string | null = null;
let accountAiSettings: { geminiApiKey: string; geminiModel: string } | null = null;

function keyStorageForActiveScope(): string {
  return activeAccountId ? `nl:v1:user:${activeAccountId}:gemini-api-key` : GEMINI_KEY_STORAGE;
}

function modelStorageForActiveScope(): string {
  return activeAccountId ? `nl:v1:user:${activeAccountId}:gemini-model` : GEMINI_MODEL_STORAGE;
}

export function getActiveGeminiAccountId(): string | null {
  return activeAccountId;
}

/**
 * Bind Gemini API Key & Model runtime to the currently logged-in user account
 * (or back to Guest mode when userId is null), preventing cross-account leakage.
 */
export function syncGeminiRuntimeFromAccount(
  userId: string | null,
  aiSettings?: { geminiApiKey?: string; geminiModel?: string }
): void {
  activeAccountId = userId;
  if (userId) {
    const cleanKey = (aiSettings?.geminiApiKey ?? '').trim();
    const rawModel = (aiSettings?.geminiModel ?? '').trim().replace(/^models\//, '');
    const cleanModel = /^[a-zA-Z0-9._-]{3,80}$/.test(rawModel) ? rawModel : DEFAULT_GEMINI_MODEL;
    accountAiSettings = { geminiApiKey: cleanKey, geminiModel: cleanModel };
    if (typeof window !== 'undefined') {
      try {
        if (cleanKey) {
          window.localStorage.setItem(keyStorageForActiveScope(), cleanKey);
        } else {
          window.localStorage.removeItem(keyStorageForActiveScope());
        }
        window.localStorage.setItem(modelStorageForActiveScope(), cleanModel);
      } catch {
        // Ignore storage errors
      }
    }
    return;
  }

  accountAiSettings = null;
  if (aiSettings && typeof window !== 'undefined') {
    try {
      if (typeof aiSettings.geminiApiKey === 'string') {
        const cleanKey = aiSettings.geminiApiKey.trim();
        if (cleanKey) window.localStorage.setItem(GEMINI_KEY_STORAGE, cleanKey);
        else window.localStorage.removeItem(GEMINI_KEY_STORAGE);
      }
      if (typeof aiSettings.geminiModel === 'string') {
        const cleanModel = aiSettings.geminiModel.trim().replace(/^models\//, '');
        if (/^[a-zA-Z0-9._-]{3,80}$/.test(cleanModel)) {
          window.localStorage.setItem(GEMINI_MODEL_STORAGE, cleanModel);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }
}

export function getStoredGeminiKey(): string {
  if (activeAccountId && accountAiSettings) {
    return accountAiSettings.geminiApiKey;
  }
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(keyStorageForActiveScope()) ?? '').trim();
  } catch {
    return '';
  }
}

export function setStoredGeminiKey(key: string): void {
  const clean = key.trim();
  if (activeAccountId) {
    accountAiSettings = {
      geminiApiKey: clean,
      geminiModel: accountAiSettings?.geminiModel || DEFAULT_GEMINI_MODEL,
    };
  }
  if (typeof window === 'undefined') return;
  if (!clean) {
    window.localStorage.removeItem(keyStorageForActiveScope());
    return;
  }
  window.localStorage.setItem(keyStorageForActiveScope(), clean);
}

export function clearStoredGeminiKey(): void {
  if (activeAccountId) {
    accountAiSettings = {
      geminiApiKey: '',
      geminiModel: accountAiSettings?.geminiModel || DEFAULT_GEMINI_MODEL,
    };
  }
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(keyStorageForActiveScope());
}

export function getStoredGeminiModel(): string {
  if (activeAccountId && accountAiSettings) {
    return accountAiSettings.geminiModel || DEFAULT_GEMINI_MODEL;
  }
  if (typeof window === 'undefined') return DEFAULT_GEMINI_MODEL;
  try {
    const val = (window.localStorage.getItem(modelStorageForActiveScope()) ?? '').trim();
    return /^[a-zA-Z0-9._-]{3,80}$/.test(val) ? val : DEFAULT_GEMINI_MODEL;
  } catch {
    return DEFAULT_GEMINI_MODEL;
  }
}

export function setStoredGeminiModel(model: string): void {
  const clean = model.trim().replace(/^models\//, '');
  if (activeAccountId) {
    accountAiSettings = {
      geminiApiKey: accountAiSettings?.geminiApiKey ?? '',
      geminiModel: clean || DEFAULT_GEMINI_MODEL,
    };
  }
  if (typeof window === 'undefined') return;
  if (!clean) {
    window.localStorage.removeItem(modelStorageForActiveScope());
    return;
  }
  window.localStorage.setItem(modelStorageForActiveScope(), clean);
}

export function clearStoredGeminiModel(): void {
  if (activeAccountId) {
    accountAiSettings = {
      geminiApiKey: accountAiSettings?.geminiApiKey ?? '',
      geminiModel: DEFAULT_GEMINI_MODEL,
    };
  }
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(modelStorageForActiveScope());
}

function sortGeminiModels(models: GeminiModelOption[]): GeminiModelOption[] {
  const rank = (id: string) => {
    if (id === 'gemini-2.5-flash') return 0;
    if (id === 'gemini-2.5-pro') return 1;
    if (id.startsWith('gemini-2.5-')) return 2;
    if (id.startsWith('gemini-2.0-flash')) return 3;
    if (id.startsWith('gemini-2.0-')) return 4;
    if (id.startsWith('gemini-1.5-')) return 5;
    return 6;
  };
  return [...models].sort((a, b) => {
    const diff = rank(a.id) - rank(b.id);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}

const EXCLUDED_MODEL_PATTERN =
  /(?:image|imagen|veo|video|tts|native-audio|live|embedding|aqa|robotics|computer-use|deep-research|vision|bisect|tuning|customtools)/i;

export function isChatAndVoiceGeminiModel(id: string, methods?: string[] | null): boolean {
  const cleanId = id.replace(/^models\//, '').trim();
  if (!cleanId.startsWith('gemini-')) return false;
  if (methods && !methods.includes('generateContent')) return false;
  if (EXCLUDED_MODEL_PATTERN.test(cleanId)) return false;
  return true;
}

function parseRawModelsList(rawList: unknown): GeminiModelOption[] {
  if (!Array.isArray(rawList)) return [];
  const dedup = new Map<string, GeminiModelOption>();
  for (const item of rawList) {
    const rec = item as Record<string, unknown>;
    const rawName = String(rec?.name ?? rec?.id ?? '');
    const methods = Array.isArray(rec?.supportedGenerationMethods)
      ? (rec.supportedGenerationMethods as string[])
      : null;
    const id = rawName.replace(/^models\//, '').trim();
    if (!isChatAndVoiceGeminiModel(id, methods)) continue;
    if (!dedup.has(id)) {
      dedup.set(id, {
        id,
        displayName: String(rec?.displayName || id),
        description: typeof rec?.description === 'string' ? rec.description : undefined,
        inputTokenLimit: typeof rec?.inputTokenLimit === 'number' ? rec.inputTokenLimit : undefined,
        outputTokenLimit: typeof rec?.outputTokenLimit === 'number' ? rec.outputTokenLimit : undefined,
      });
    }
  }
  return sortGeminiModels(Array.from(dedup.values()));
}

export async function fetchAvailableGeminiModels(overrideKey?: string): Promise<{
  models: GeminiModelOption[];
  source: 'byok' | 'lan-proxy' | 'fallback';
  error?: string;
}> {
  const key = (overrideKey ?? getStoredGeminiKey()).trim();

  if (key) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}&pageSize=100`;
      const res = await fetch(endpoint, { method: 'GET' });
      const data = (await res.json().catch(() => ({}))) as {
        models?: unknown[];
        error?: { message?: string };
      };
      if (!res.ok) {
        return {
          models: FALLBACK_GEMINI_MODELS,
          source: 'fallback',
          error: data?.error?.message || `Không thể tải model (HTTP ${res.status}).`,
        };
      }
      const parsed = parseRawModelsList(data.models);
      if (parsed.length === 0) {
        return {
          models: FALLBACK_GEMINI_MODELS,
          source: 'fallback',
          error: 'Tài khoản không trả về model generateContent nào, đang dùng danh sách mặc định.',
        };
      }
      return { models: parsed, source: 'byok' };
    } catch {
      return {
        models: FALLBACK_GEMINI_MODELS,
        source: 'fallback',
        error: 'Lỗi mạng khi gọi Google Gemini Models API.',
      };
    }
  }

  const proxyOk = await checkLanProxyStatus();
  if (proxyOk) {
    try {
      const res = await fetch('/api/ai/models', { method: 'GET' });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        models?: unknown[];
        error?: string;
      };
      if (res.ok && data.ok) {
        const parsed = parseRawModelsList(data.models);
        if (parsed.length > 0) {
          return { models: parsed, source: 'lan-proxy' };
        }
      }
      return {
        models: FALLBACK_GEMINI_MODELS,
        source: 'fallback',
        error: data.error || 'Không thể tải danh sách model từ LAN Proxy.',
      };
    } catch {
      return {
        models: FALLBACK_GEMINI_MODELS,
        source: 'fallback',
        error: 'Lỗi kết nối LAN Proxy khi tải model.',
      };
    }
  }

  return { models: FALLBACK_GEMINI_MODELS, source: 'fallback' };
}

export function resetLanProxyCache(): void {
  lanProxyChecked = false;
  lanProxyAvailable = false;
}

export async function checkLanProxyStatus(): Promise<boolean> {
  if (lanProxyChecked) return lanProxyAvailable;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    lanProxyChecked = true;
    lanProxyAvailable = false;
    return false;
  }
  try {
    const res = await fetch('/api/ai/status', { method: 'GET' });
    if (!res.ok) {
      lanProxyAvailable = false;
    } else {
      const json = (await res.json()) as { available?: boolean };
      lanProxyAvailable = Boolean(json.available);
    }
  } catch {
    lanProxyAvailable = false;
  }
  lanProxyChecked = true;
  return lanProxyAvailable;
}

export async function getAiConnectionMode(): Promise<AiConnectionMode> {
  if (getStoredGeminiKey()) return 'byok';
  const proxy = await checkLanProxyStatus();
  if (proxy) return 'lan-proxy';
  return 'none';
}

interface RawGenerateArgs {
  prompt: string;
  systemInstruction?: string;
  responseMimeType?: string;
  overrideKey?: string;
  overrideModel?: string;
}

async function generateWithGemini({
  prompt,
  systemInstruction,
  responseMimeType,
  overrideKey,
  overrideModel,
}: RawGenerateArgs): Promise<string> {
  const key = (overrideKey ?? getStoredGeminiKey()).trim();
  const activeModel = (overrideModel ?? getStoredGeminiModel()).trim() || DEFAULT_GEMINI_MODEL;

  // 1. Prefer user BYOK key when provided (works on GitHub Pages AND LAN)
  if (key) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
        generationConfig: {
          temperature: 0.4,
          ...(responseMimeType ? { responseMimeType } : {}),
        },
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    if (!res.ok) {
      throw new Error(data?.error?.message || `Gemini API trả về lỗi HTTP ${res.status}`);
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p?.text ?? '')
        .join('')
        .trim() ?? '';

    if (!text) {
      throw new Error('Gemini không trả về nội dung phản hồi.');
    }
    return text;
  }

  // 2. Fallback to LAN server.mjs proxy (/api/ai/generate)
  const proxyOk = await checkLanProxyStatus();
  if (!proxyOk) {
    throw new Error('NO_GEMINI_CONFIG');
  }

  const res = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, systemInstruction, responseMimeType, model: activeModel }),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; text?: string; error?: string };
  if (!res.ok || !data.ok || !data.text) {
    throw new Error(data.error || `LAN Proxy lỗi HTTP ${res.status}`);
  }
  return data.text;
}

function parseJsonFromAi<T>(rawText: string): T {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

export async function testGeminiConnection(
  overrideKey?: string,
  overrideModel?: string
): Promise<{ ok: boolean; message: string }> {
  const activeModel = (overrideModel ?? getStoredGeminiModel()).trim() || DEFAULT_GEMINI_MODEL;
  try {
    const reply = await generateWithGemini({
      prompt: 'Reply with only the word OK.',
      overrideKey,
      overrideModel: activeModel,
    });
    return {
      ok: true,
      message: `Kết nối Gemini (${activeModel}) thành công! (${reply.slice(0, 20)})`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi không xác định';
    if (msg === 'NO_GEMINI_CONFIG') {
      return {
        ok: false,
        message: 'Chưa có Gemini API Key cá nhân và máy chủ LAN chưa cấu hình .env.',
      };
    }
    return { ok: false, message: msg };
  }
}

export async function evaluateEnglishSpeech(args: {
  transcript: string;
  contextPrompt?: string;
  targetPhrases?: string[];
}): Promise<SpeechEvaluationResult> {
  const systemInstruction =
    'You are an expert English Speaking Coach for Vietnamese learners (CEFR A2–C1). ' +
    'Return ONLY valid JSON matching the exact schema requested. Keep Vietnamese explanations concise, encouraging, and focused on natural collocations instead of word-by-word translation.';

  const prompt = `Evaluate this Vietnamese learner's spoken English transcript.
Context/Task: ${args.contextPrompt || 'Everyday & knowledge English speaking practice'}
Target phrases (if any): ${(args.targetPhrases ?? []).join(', ') || 'None'}
Learner transcript: "${args.transcript}"

Return ONLY valid JSON with this exact structure:
{
  "bandEstimate": "B1+" (one of A2, A2+, B1, B1+, B2, B2+, C1),
  "naturalnessScore": 82 (integer 0-100),
  "strengthsVi": "1-2 short sentences in Vietnamese praising what they did well",
  "corrections": [
    {
      "original": "exact short phrase from learner",
      "better": "natural native collocation/grammar",
      "reasonVi": "brief Vietnamese explanation"
    }
  ],
  "upgradedVersionEn": "Smooth, natural Band B2/C1 rewrite of the learner's exact idea (2-4 sentences)",
  "upgradedVersionVi": "Natural Vietnamese translation of upgradedVersionEn"
}`;

  const raw = await generateWithGemini({
    prompt,
    systemInstruction,
    responseMimeType: 'application/json',
  });
  return parseJsonFromAi<SpeechEvaluationResult>(raw);
}

export async function continueRoleplayWithAi(args: {
  scenarioTitleEn: string;
  scenarioSettingVi: string;
  partnerRole: string;
  history: Array<{ role: 'partner' | 'user'; text: string }>;
  userMessage: string;
}): Promise<RoleplayAiTurnResult> {
  const systemInstruction =
    'You are a friendly, realistic English conversation partner AND subtle language coach for a Vietnamese learner. ' +
    'Stay strictly in character for partnerReplyEn (1-2 natural spoken sentences), and give a brief Vietnamese coaching tip + upgraded phrasing for the learner’s last reply. Return ONLY valid JSON.';

  const transcriptHistory = args.history
    .map((m) => `${m.role === 'partner' ? args.partnerRole : 'LEARNER'}: ${m.text}`)
    .join('\n');

  const prompt = `Scenario: ${args.scenarioTitleEn}
Setting: ${args.scenarioSettingVi}
Your role: ${args.partnerRole}
Conversation so far:
${transcriptHistory}
LEARNER: ${args.userMessage}

Return ONLY valid JSON:
{
  "partnerReplyEn": "Your natural in-character reply (1-2 sentences, advancing the conversation realistically)",
  "partnerReplyVi": "Vietnamese translation of partnerReplyEn",
  "quickFeedbackVi": "1 concise Vietnamese sentence evaluating the learner's last message (grammar/politeness/collocation)",
  "nativeUpgradeEn": "How a native speaker would phrase the learner's last message even more naturally"
}`;

  const raw = await generateWithGemini({
    prompt,
    systemInstruction,
    responseMimeType: 'application/json',
  });
  return parseJsonFromAi<RoleplayAiTurnResult>(raw);
}

export async function chatWithAiTutor(args: {
  language: 'en' | 'zh';
  mode: AiTutorMode;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  userMessage: string;
}): Promise<AiTutorReply> {
  const langLabel = args.language === 'en' ? 'English (CEFR A2–C1)' : 'Mandarin Chinese (HSK 1–4, include Pinyin in parentheses when helpful)';
  const modeInstructions: Record<AiTutorMode, string> = {
    free_chat:
      'Engage in natural, friendly conversation in the target language (2-4 sentences). Gently point out any unnatural phrasing in coachTipVi + betterPhrasing if the learner wrote in the target language.',
    sentence_coach:
      'Analyze the learner’s sentence carefully. In replyTarget, give the clearest natural rewrite(s). In replyVi, explain why. Put the single best native upgrade in betterPhrasing and a concise tip in coachTipVi.',
    grammar_tutor:
      'Explain the grammar point, collocation, or vocabulary question clearly with 2 practical real-life example sentences in replyTarget, and a concise Vietnamese breakdown in replyVi.',
    work_interview:
      'Act as an international interviewer or senior colleague. Respond professionally in character in replyTarget (2-3 sentences), ask one focused follow-up question, and give a brief Vietnamese speaking/phrasing upgrade in coachTipVi + betterPhrasing.',
  };

  const systemInstruction =
    `You are an expert, warm, practical ${langLabel} AI Tutor for Vietnamese learners. ` +
    `${modeInstructions[args.mode]} ` +
    'Return ONLY valid JSON matching the exact requested schema.';

  const recentHistory = args.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'LEARNER' : 'TUTOR'}: ${m.text}`)
    .join('\n');

  const prompt = `Language: ${langLabel}
Mode: ${args.mode}
Recent conversation:
${recentHistory || '(New conversation)'}
LEARNER: ${args.userMessage}

Return ONLY valid JSON:
{
  "replyTarget": "Your main response in ${args.language === 'en' ? 'English' : 'Chinese (with Pinyin if helpful)'} (2-4 natural sentences)",
  "replyVi": "Clear, natural Vietnamese translation or concise Vietnamese explanation",
  "coachTipVi": "Optional 1-sentence Vietnamese feedback on grammar/collocation/tone (omit or empty string if not applicable)",
  "betterPhrasing": "Optional natural native rewrite of the learner's message in the target language (omit or empty string if learner asked a Vietnamese question)",
  "followUpPrompt": "Optional short suggested next reply or question in the target language so the learner can continue easily"
}`;

  const raw = await generateWithGemini({
    prompt,
    systemInstruction,
    responseMimeType: 'application/json',
  });
  return parseJsonFromAi<AiTutorReply>(raw);
}

export async function evaluateDictionarySentence(args: {
  word: string;
  meaningVi?: string;
  partOfSpeech?: string;
  userSentence: string;
}): Promise<DictionarySentenceFeedback> {
  const systemInstruction =
    'You are a practical, encouraging English Speaking & Writing Coach for Vietnamese learners. ' +
    'Evaluate whether the learner used the target English word/phrase naturally in a real-life sentence. ' +
    'Return ONLY valid JSON matching the exact schema.';

  const prompt = `Target word/phrase: "${args.word}" (${args.partOfSpeech || 'vocabulary'})
Vietnamese meaning: ${args.meaningVi || 'N/A'}
Learner's sentence: "${args.userSentence}"

Return ONLY valid JSON:
{
  "isCorrectUsage": true,
  "score": 86,
  "verdictVi": "1-2 short sentences in Vietnamese praising what works and pointing out any grammar/collocation fix",
  "naturalUpgradeEn": "How a native speaker would say this exact idea naturally using '${args.word}'",
  "naturalUpgradeVi": "Natural Vietnamese translation of naturalUpgradeEn",
  "collocations": ["3 short real-life collocations/phrases using '${args.word}'"]
}`;

  try {
    const raw = await generateWithGemini({
      prompt,
      systemInstruction,
      responseMimeType: 'application/json',
    });
    const parsed = parseJsonFromAi<Omit<DictionarySentenceFeedback, 'usedAi'>>(raw);
    return {
      isCorrectUsage: Boolean(parsed.isCorrectUsage),
      score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 75))),
      verdictVi: parsed.verdictVi || 'Câu của bạn đã truyền tải đúng ý.',
      naturalUpgradeEn: parsed.naturalUpgradeEn || args.userSentence,
      naturalUpgradeVi: parsed.naturalUpgradeVi || '',
      collocations: Array.isArray(parsed.collocations) ? parsed.collocations.slice(0, 4) : [],
      usedAi: true,
    };
  } catch (err) {
    if (err instanceof Error && err.message === 'NO_GEMINI_CONFIG') {
      // Helpful offline check when user has not connected Gemini API Key yet
      const normalized = args.userSentence.toLowerCase();
      const stem = args.word.toLowerCase().split(/\s+/)[0].replace(/(?:e|y|ing|ed)$/, '');
      const containsWord =
        normalized.includes(args.word.toLowerCase()) || (stem.length >= 3 && normalized.includes(stem));
      const wordCount = args.userSentence.trim().split(/\s+/).filter(Boolean).length;
      const isGood = containsWord && wordCount >= 4;
      return {
        isCorrectUsage: isGood,
        score: isGood ? 78 : containsWord ? 60 : 40,
        verdictVi: isGood
          ? `Bạn đã đưa "${args.word}" vào câu hoàn chỉnh (${wordCount} từ). Kết nối Gemini API Key trong Cài đặt AI để được chấm ngữ pháp & nâng cấp chuẩn bản xứ.`
          : containsWord
            ? `Câu còn hơi ngắn (${wordCount} từ) — hãy thêm ngữ cảnh cụ thể (ai, khi nào, ở đâu) để nhớ từ sâu hơn.`
            : `Chưa thấy từ "${args.word}" trong câu của bạn — hãy thử dùng trực tiếp từ này trong một tình huống thật.`,
        naturalUpgradeEn: args.userSentence.trim(),
        naturalUpgradeVi: 'Gắn Gemini API Key trong mục Cài đặt AI để xem phiên bản viết lại chuẩn bản xứ.',
        collocations: [`use "${args.word}" in context`],
        usedAi: false,
      };
    }
    throw err;
  }
}
