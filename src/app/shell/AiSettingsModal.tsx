import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearStoredGeminiKey,
  DEFAULT_GEMINI_MODEL,
  getAiConnectionMode,
  getStoredGeminiKey,
  setStoredGeminiKey,
  testGeminiConnection,
  type AiConnectionMode,
} from '@core/ai/geminiService';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';

interface AiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onStatusChange?: (mode: AiConnectionMode) => void;
}

export function AiSettingsModal({ open, onClose, onStatusChange }: AiSettingsModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [mode, setMode] = useState<AiConnectionMode>('none');
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const refreshMode = async () => {
    const next = await getAiConnectionMode();
    setMode(next);
    onStatusChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    setApiKeyInput(getStoredGeminiKey());
    setFeedback(null);
    void refreshMode();
  }, [open]);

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
    setStoredGeminiKey(apiKeyInput);
    await refreshMode();
    setFeedback({
      ok: true,
      text: apiKeyInput.trim()
        ? 'Đã lưu Gemini API Key cục bộ trên trình duyệt này.'
        : 'Đã xóa Key cá nhân.',
    });
  };

  const handleClear = async () => {
    clearStoredGeminiKey();
    setApiKeyInput('');
    await refreshMode();
    setFeedback({ ok: true, text: 'Đã xóa Gemini API Key khỏi trình duyệt.' });
  };

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    const trimmed = apiKeyInput.trim();
    if (trimmed) {
      setStoredGeminiKey(trimmed);
    }
    const res = await testGeminiConnection(trimmed || undefined);
    await refreshMode();
    setFeedback({ ok: res.ok, text: res.message });
    setTesting(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt Gia sư Gemini AI"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-[540px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Cấu hình Gia sư Gemini AI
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

        <div className="p-5 space-y-4">
          {/* Status Banner */}
          <div className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                Trạng thái kết nối ({DEFAULT_GEMINI_MODEL})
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
