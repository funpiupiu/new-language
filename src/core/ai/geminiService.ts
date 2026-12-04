export const GEMINI_KEY_STORAGE = 'nl:v1:gemini-api-key';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export type AiConnectionMode = 'byok' | 'lan-proxy' | 'none';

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

let lanProxyChecked = false;
let lanProxyAvailable = false;

export function getStoredGeminiKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(GEMINI_KEY_STORAGE) ?? '').trim();
  } catch {
    return '';
  }
}

export function setStoredGeminiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const clean = key.trim();
  if (!clean) {
    clearStoredGeminiKey();
    return;
  }
  window.localStorage.setItem(GEMINI_KEY_STORAGE, clean);
}

export function clearStoredGeminiKey(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(GEMINI_KEY_STORAGE);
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
}

async function generateWithGemini({
  prompt,
  systemInstruction,
  responseMimeType,
  overrideKey,
}: RawGenerateArgs): Promise<string> {
  const key = (overrideKey ?? getStoredGeminiKey()).trim();

  // 1. Prefer user BYOK key when provided (works on GitHub Pages AND LAN)
  if (key) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${DEFAULT_GEMINI_MODEL}:generateContent?key=${encodeURIComponent(key)}`;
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
    body: JSON.stringify({ prompt, systemInstruction, responseMimeType }),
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

export async function testGeminiConnection(overrideKey?: string): Promise<{ ok: boolean; message: string }> {
  try {
    const reply = await generateWithGemini({
      prompt: 'Reply with only the word OK.',
      overrideKey,
    });
    return {
      ok: true,
      message: `Kết nối Gemini (${DEFAULT_GEMINI_MODEL}) thành công! (${reply.slice(0, 20)})`,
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
