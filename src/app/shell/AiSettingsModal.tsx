import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  FALLBACK_GEMINI_MODELS,
  fetchAvailableGeminiModels,
  getAiConnectionMode,
  getStoredGeminiKey,
  getStoredGeminiModel,
  testGeminiConnection,
  type AiConnectionMode,
  type GeminiModelOption,
} from '@core/ai/geminiService';
import { useAppStore } from '@core/stores/useAppStore';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';

interface AiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onStatusChange?: (mode: AiConnectionMode) => void;
}

export function AiSettingsModal({ open, onClose, onStatusChange }: AiSettingsModalProps) {
  const currentUser = useAppStore((s) => s.currentUser);
  const authBackendMode = useAppStore((s) => s.authBackendMode);
  const updateAiSettings = useAppStore((s) => s.updateAiSettings);
  const clearAccountAiKey = useAppStore((s) => s.clearAccountAiKey);
  const setAuthModalOpen = useAppStore((s) => s.setAuthModalOpen);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [mode, setMode] = useState<AiConnectionMode>('none');
  const [selectedModel, setSelectedModel] = useState<string>(() => getStoredGeminiModel());
  const [models, setModels] = useState<GeminiModelOption[]>(FALLBACK_GEMINI_MODELS);
  const [modelsSource, setModelsSource] = useState<'byok' | 'lan-proxy' | 'fallback'>('fallback');
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const refreshMode = async () => {
    const next = await getAiConnectionMode();
    setMode(next);
    onStatusChange?.(next);
    return next;
  };

  const loadModels = async (overrideKey?: string) => {
    setLoadingModels(true);
    setModelsError(null);
    const result = await fetchAvailableGeminiModels(overrideKey);
    setModels(result.models);
    setModelsSource(result.source);
    if (result.error) {
      setModelsError(result.error);
    }
    const current = getStoredGeminiModel();
    if (result.source !== 'fallback' && result.models.length > 0) {
      const exists = result.models.some((m) => m.id === current);
      if (!exists) {
        const preferred = result.models[0].id;
        setSelectedModel(preferred);
        updateAiSettings({ geminiModel: preferred });
      }
    }
    setLoadingModels(false);
  };

  useEffect(() => {
    if (!open) return;
    const savedKey = getStoredGeminiKey();
    setApiKeyInput(savedKey);
    setSelectedModel(getStoredGeminiModel());
    setFeedback(null);
    setModelsError(null);
    void (async () => {
      const nextMode = await refreshMode();
      if (nextMode !== 'none') {
        await loadModels(savedKey || undefined);
      } else {
        setModels(FALLBACK_GEMINI_MODELS);
        setModelsSource('fallback');
      }
    })();
  }, [open, currentUser?.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    const res = await updateAiSettings({ geminiApiKey: trimmed, geminiModel: selectedModel });
    const nextMode = await refreshMode();
    setFeedback({
      ok: true,
      text: trimmed
        ? currentUser
          ? res.savedToDatabase
            ? `Đã lưu Gemini API Key vào CSDL SQLite cho @${currentUser.username} (sẽ tự động điền khi đăng nhập).`
            : `Đã lưu Gemini API Key riêng cho tài khoản @${currentUser.username}.`
          : 'Đã lưu Gemini API Key cục bộ cho chế độ Khách.'
        : 'Đã xóa Key cá nhân.',
    });
    if (nextMode !== 'none') {
      await loadModels(trimmed || undefined);
    } else {
      setModels(FALLBACK_GEMINI_MODELS);
      setModelsSource('fallback');
      setModelsError(null);
    }
  };

  const handleClear = async () => {
    const res = await clearAccountAiKey();
    setApiKeyInput('');
    const nextMode = await refreshMode();
    if (nextMode === 'lan-proxy') {
      await loadModels();
    } else {
      setModels(FALLBACK_GEMINI_MODELS);
      setModelsSource('fallback');
      setModelsError(null);
    }
    setFeedback({
      ok: true,
      text: currentUser
        ? res.deletedFromDatabase
          ? `Đã xóa Gemini API Key khỏi CSDL SQLite của tài khoản @${currentUser.username}.`
          : `Đã xóa Gemini API Key khỏi tài khoản @${currentUser.username}.`
        : 'Đã xóa Gemini API Key khỏi trình duyệt.',
    });
  };

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    const trimmed = apiKeyInput.trim();
    if (trimmed) {
      await updateAiSettings({ geminiApiKey: trimmed, geminiModel: selectedModel });
    }
    const res = await testGeminiConnection(trimmed || undefined, selectedModel);
    await refreshMode();
    setFeedback({ ok: res.ok, text: res.message });
    setTesting(false);
  };

  const handleModelChange = (nextModel: string) => {
    setSelectedModel(nextModel);
    void updateAiSettings({ geminiModel: nextModel });
    setFeedback({
      ok: true,
      text: currentUser
        ? `Đã lưu model ${nextModel} cho tài khoản @${currentUser.username}.`
        : `Đã chuyển sang model ${nextModel}.`,
    });
  };

  const modelOptions = models.some((m) => m.id === selectedModel)
    ? models
    : [{ id: selectedModel, displayName: selectedModel }, ...models];
  const activeModelMeta = modelOptions.find((m) => m.id === selectedModel);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt Gia sư Gemini AI"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-[560px] max-h-[90dvh] flex flex-col rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] shrink-0">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[var(--accent-primary)]" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Cài đặt · Gia sư Gemini AI
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt Gemini AI"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Account Scope Banner */}
          <div className="px-3.5 py-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <User className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
              {currentUser ? (
                <span className="text-[var(--text-primary)] truncate">
                  {authBackendMode === 'lan-server' ? 'Lưu trong CSDL SQLite:' : 'Lưu theo tài khoản:'}{' '}
                  <strong>{currentUser.displayName}</strong>{' '}
                  <span className="font-mono-meta text-[11px] text-[var(--text-tertiary)]">
                    @{currentUser.username}
                  </span>
                </span>
              ) : (
                <span className="text-[var(--text-secondary)]">
                  Đang ở <strong>Chế độ Khách</strong> — đăng nhập để tách & đồng bộ Gemini Key theo tài khoản riêng.
                </span>
              )}
            </div>
            {!currentUser && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setAuthModalOpen(true);
                }}
                className="text-[11.5px] font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer shrink-0"
              >
                Đăng nhập →
              </button>
            )}
          </div>

          {/* Status Banner */}
          <div className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5 min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-[var(--text-primary)] truncate">
                Trạng thái kết nối ({selectedModel})
              </div>
              <div className="text-[11.5px] text-[var(--text-secondary)]">
                {mode === 'byok'
                  ? 'Đang dùng Gemini API Key cá nhân (chạy được cả GitHub Pages & LAN).'
                  : mode === 'lan-proxy'
                    ? 'Đang kết nối an toàn qua LAN Proxy (/api/ai/generate từ file .env).'
                    : 'Chưa cấu hình Key — nhập Key miễn phí bên dưới hoặc đặt GEMINI_API_KEY vào file .env trên máy chủ LAN.'}
              </div>
            </div>
            <Badge tone={mode === 'none' ? 'warning' : 'success'}>
              {mode === 'byok'
                ? 'Đã kết nối · BYOK'
                : mode === 'lan-proxy'
                  ? 'Đã kết nối · LAN Proxy'
                  : 'Chưa cấu hình'}
            </Badge>
          </div>

          {/* BYOK Form */}
          <form onSubmit={(e) => void handleSave(e)} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gemini-api-key-input" className="text-[12.5px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>Gemini API Key cá nhân (BYOK)</span>
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-primary)] hover:underline"
              >
                <span>Lấy Key miễn phí</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="relative">
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                autoComplete="off"
                className="w-full h-10 pl-3 pr-10 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono-meta text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Ẩn API Key' : 'Hiện API Key'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" variant="primary" size="sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Lưu Key</span>
              </Button>
              <Button type="button" variant="secondary" size="sm" disabled={testing} onClick={() => void handleTest()}>
                {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Kiểm tra kết nối</span>
              </Button>
              {getStoredGeminiKey() && (
                <Button type="button" variant="ghost" size="sm" onClick={() => void handleClear()}>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa Key</span>
                </Button>
              )}
            </div>
          </form>

          {/* Dynamic Model Selector */}
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="gemini-model-select"
                className="text-[12.5px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
              >
                <Cpu className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>Model Gemini Chat & Voice khả dụng</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono-meta text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {modelsSource === 'byok'
                    ? `${models.length} model từ tài khoản`
                    : modelsSource === 'lan-proxy'
                      ? `${models.length} model từ LAN`
                      : 'Danh sách mặc định'}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={loadingModels}
                  onClick={() => void loadModels(apiKeyInput.trim() || undefined)}
                >
                  {loadingModels ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>Tải model khả dụng</span>
                </Button>
              </div>
            </div>

            <select
              id="gemini-model-select"
              aria-label="Chọn model Gemini khả dụng"
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full h-10 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] cursor-pointer"
            >
              {modelOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName !== m.id ? `${m.displayName} (${m.id})` : m.id}
                </option>
              ))}
            </select>

            {activeModelMeta && (
              <div className="p-2.5 rounded-[7px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11.5px] text-[var(--text-secondary)] space-y-1">
                {activeModelMeta.description && (
                  <p className="leading-relaxed">{activeModelMeta.description}</p>
                )}
                {(activeModelMeta.inputTokenLimit || activeModelMeta.outputTokenLimit) && (
                  <div className="font-mono-meta text-[10.5px] text-[var(--text-tertiary)] flex flex-wrap gap-3">
                    {activeModelMeta.inputTokenLimit && (
                      <span>Input tối đa: {activeModelMeta.inputTokenLimit.toLocaleString()} tokens</span>
                    )}
                    {activeModelMeta.outputTokenLimit && (
                      <span>Output tối đa: {activeModelMeta.outputTokenLimit.toLocaleString()} tokens</span>
                    )}
                  </div>
                )}
              </div>
            )}

            {modelsError && (
              <p className="text-[11.5px] text-[var(--semantic-warning)]">{modelsError}</p>
            )}
          </div>

          {feedback && (
            <div
              className={
                feedback.ok
                  ? 'p-3 rounded-[7px] bg-[var(--semantic-success-tint)] text-[var(--semantic-success)] text-[12.5px] font-medium'
                  : 'p-3 rounded-[7px] bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)] text-[12.5px] font-medium'
              }
            >
              {feedback.text}
            </div>
          )}

          {/* Privacy & LAN Note */}
          <div className="p-3 rounded-[7px] bg-[var(--bg-subtle)] text-[12px] text-[var(--text-secondary)] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
            <span>
              <strong>Bảo mật tuyệt đối:</strong> Key cá nhân chỉ lưu trong <code>localStorage</code> trên máy bạn và gửi trực tiếp tới Google Gemini API. Nếu chạy LAN nội bộ (<code>server.mjs:3003</code>), bạn chỉ cần tạo file <code>.env</code> chứa <code>GEMINI_API_KEY=...</code> để cả mạng LAN dùng chung an toàn.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
