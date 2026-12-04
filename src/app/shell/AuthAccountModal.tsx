import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useAppStore } from '@core/stores/useAppStore';
import { detectAuthBackendMode } from '@core/auth/authService';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

const ENGLISH_UNIT_IDS = new Set(ENGLISH_LESSONS.map((l) => l.id));

interface AuthAccountModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthAccountModal({ open, onClose }: AuthAccountModalProps) {
  const currentUser = useAppStore((s) => s.currentUser);
  const authBackendMode = useAppStore((s) => s.authBackendMode);
  const data = useAppStore((s) => s.data);
  const registerAccount = useAppStore((s) => s.registerAccount);
  const loginAccount = useAppStore((s) => s.loginAccount);
  const logoutAccount = useAppStore((s) => s.logoutAccount);
  const updateAccountDisplayName = useAppStore((s) => s.updateAccountDisplayName);
  const syncAccountProgress = useAppStore((s) => s.syncAccountProgress);
  const exportBackupJson = useAppStore((s) => s.exportBackupJson);

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [carryGuest, setCarryGuest] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [detectedMode, setDetectedMode] = useState(authBackendMode);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setPassword('');
    if (currentUser) {
      setEditName(currentUser.displayName);
    }
    let active = true;
    void detectAuthBackendMode().then((m) => {
      if (active) setDetectedMode(m);
    });
    return () => {
      active = false;
    };
  }, [open, currentUser]);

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

  const enCompletedUnits = data.completedLessonsByLang.en.filter((id) => ENGLISH_UNIT_IDS.has(id)).length;
  const enSrsCount = data.srsByLang.en.length;
  const enReadCount = Object.keys(data.readReadingsByLang?.en ?? {}).length;
  const totalActions = Object.values(data.activityByDate ?? {}).reduce((a, b) => a + b, 0);

  const handleSubmitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res =
        tab === 'login'
          ? await loginAccount({ username, password })
          : await registerAccount({
              username,
              displayName: displayName || username,
              password,
              carryGuestProgress: carryGuest,
            });
      if (!res.ok) {
        setErrorMsg(res.error || 'Thao tác không thành công.');
      } else {
        setUsername('');
        setDisplayName('');
        setPassword('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `new-language-${currentUser?.username || 'account'}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentUser ? 'Quản lý Tài khoản Cá nhân' : 'Đăng nhập hoặc Đăng ký Tài khoản'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-[480px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--accent-primary)]" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              {currentUser ? 'Tài khoản & Tiến trình Cá nhân' : 'Đăng nhập · Lưu Tiến trình Riêng'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại tài khoản"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Storage Mode Pill */}
          <div className="p-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
              <Cloud className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>
                {detectedMode === 'lan-server'
                  ? 'Chế độ đồng bộ Máy chủ LAN (điện thoại ↔ máy tính)'
                  : 'Chế độ Đa tài khoản riêng biệt trên trình duyệt'}
              </span>
            </span>
            <Badge tone={detectedMode === 'lan-server' ? 'success' : 'accent'}>
              {detectedMode === 'lan-server' ? 'LAN Sync' : 'Local Profile'}
            </Badge>
          </div>

          {currentUser ? (
            /* Logged-In Account Dashboard */
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 p-3.5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/30">
                <div className="w-11 h-11 rounded-full bg-[var(--accent-primary)] text-white font-semibold text-[16px] flex items-center justify-center shrink-0 uppercase">
                  {currentUser.displayName.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold text-[var(--text-primary)] truncate">
                    {currentUser.displayName}
                  </div>
                  <div className="font-mono-meta text-[12px] text-[var(--text-tertiary)] truncate">
                    @{currentUser.username}
                  </div>
                </div>
                <Badge tone="success">Đang đăng nhập</Badge>
              </div>

              {/* Personal Progress Snapshot */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Bài học Tiếng Anh', value: `${enCompletedUnits}/${ENGLISH_LESSONS.length} Unit` },
                  { label: 'Kho thẻ SRS riêng', value: `${enSrsCount} thẻ` },
                  { label: 'Bài đọc đã đo WPM', value: `${enReadCount} bài` },
                  { label: 'Tổng hoạt động học', value: `${totalActions} lượt` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  >
                    <div className="text-[11px] text-[var(--text-tertiary)]">{stat.label}</div>
                    <div className="font-mono-meta text-[15px] font-semibold text-[var(--text-primary)] mt-0.5">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Edit Display Name */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateAccountDisplayName(editName);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  aria-label="Tên hiển thị của bạn"
                  placeholder="Tên hiển thị"
                  className="flex-1 h-9 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <Button type="submit" variant="secondary" size="sm" className="h-9">
                  Đổi tên
                </Button>
              </form>

              {/* Actions */}
              <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={syncing}
                    onClick={async () => {
                      setSyncing(true);
                      await syncAccountProgress();
                      setSyncing(false);
                    }}
                  >
                    {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    <span>Lưu &amp; Đồng bộ</span>
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={handleDownloadBackup}>
                    <Download className="w-3.5 h-3.5" />
                    <span>Sao lưu JSON</span>
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await logoutAccount();
                    onClose();
                  }}
                  className="text-[var(--semantic-danger)] hover:text-[var(--semantic-danger)]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </Button>
              </div>
            </div>
          ) : (
            /* Login / Register Tabs */
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg(null);
                  }}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[6px] text-[13px] font-semibold transition-colors cursor-pointer',
                    tab === 'login'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[var(--text-secondary)]'
                  )}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Đăng nhập</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setErrorMsg(null);
                  }}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[6px] text-[13px] font-semibold transition-colors cursor-pointer',
                    tab === 'register'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[var(--text-secondary)]'
                  )}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Đăng ký mới</span>
                </button>
              </div>

              <form onSubmit={(e) => void handleSubmitAuth(e)} className="space-y-3">
                {tab === 'register' && (
                  <div className="space-y-1">
                    <label htmlFor="auth-displayname" className="text-[12px] font-semibold text-[var(--text-primary)] block">
                      Tên hiển thị
                    </label>
                    <input
                      id="auth-displayname"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="VD: Minh Anh"
                      className="w-full h-10 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label htmlFor="auth-username" className="text-[12px] font-semibold text-[var(--text-primary)] block">
                    Tên đăng nhập (hoặc Email)
                  </label>
                  <input
                    id="auth-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="vd: minhanh hoặc minh@email.com"
                    autoComplete="username"
                    className="w-full h-10 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="auth-password" className="text-[12px] font-semibold text-[var(--text-primary)] block">
                    Mật khẩu
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                    className="w-full h-10 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>

                {tab === 'register' && (
                  <label className="flex items-start gap-2 text-[12.5px] text-[var(--text-secondary)] cursor-pointer select-none pt-0.5">
                    <input
                      type="checkbox"
                      checked={carryGuest}
                      onChange={(e) => setCarryGuest(e.target.checked)}
                      className="mt-0.5 accent-[var(--accent-primary)]"
                    />
                    <span>Chuyển toàn bộ tiến trình đang học ở chế độ Khách sang tài khoản mới này.</span>
                  </label>
                )}

                {errorMsg && (
                  <div className="p-2.5 rounded-[7px] bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)] text-[12.5px] font-medium">
                    {errorMsg}
                  </div>
                )}

                <Button type="submit" variant="primary" disabled={submitting} className="w-full h-10 justify-center">
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : tab === 'login' ? (
                    <LogIn className="w-4 h-4" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{tab === 'login' ? 'Đăng nhập vào tài khoản' : 'Tạo tài khoản & Lưu tiến trình'}</span>
                </Button>
              </form>

              <div className="p-3 rounded-[7px] bg-[var(--bg-subtle)] text-[11.5px] text-[var(--text-secondary)] leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                <span>
                  Mật khẩu được băm mật mã một chiều (salted hash). Mỗi tài khoản có kho bài học, thẻ SRS, tốc độ đọc WPM và chuỗi ngày học tách biệt 100%.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
