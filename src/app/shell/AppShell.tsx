import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BookA,
  BookOpen,
  Compass,
  Keyboard,
  Layers,
  LayoutGrid,
  RotateCw,
  Search,
  Settings,
  Sparkles,
  User,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAppStore } from '@core/stores/useAppStore';
import { getLanguagePlugin } from '@langs/registry';
import { isCardDue } from '@core/srs/engine';
import { getAiConnectionMode, type AiConnectionMode } from '@core/ai/geminiService';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { ShortcutsModal } from './ShortcutsModal';
import { AiSettingsModal } from './AiSettingsModal';
import { AuthAccountModal } from './AuthAccountModal';
import { ComingSoonPreview } from './ComingSoonPreview';
import { InspectorSlot } from './InspectorSlot';
import { EnglishQuickLookupModal } from '@langs/english/components/EnglishQuickLookupModal';
import { speechService } from '@core/speech/speechService';
import { cn } from '@shared/cn';

interface AppShellProps {
  children: ReactNode;
  topbarControls?: ReactNode;
  breadcrumb?: string;
}

const NAV_ITEMS_BASE = [
  { to: '/', label: 'Bàn học', icon: LayoutGrid },
  { to: '/foundations', label: 'Nền tảng', icon: Compass },
  { to: '/lessons', label: 'Bài học', icon: Layers },
  { to: '/reader', label: 'Phòng đọc', icon: BookOpen },
  { to: '/review', label: 'Ôn tập', icon: RotateCw },
  { to: '/ai', label: 'Gia sư AI', icon: Sparkles },
];

const NAV_ITEMS_EN = [
  { to: '/', label: 'Bàn học', icon: LayoutGrid },
  { to: '/foundations', label: 'Nền tảng', icon: Compass },
  { to: '/lessons', label: 'Bài học', icon: Layers },
  { to: '/reader', label: 'Phòng đọc', icon: BookOpen },
  { to: '/dictionary', label: 'Từ điển', icon: BookA },
  { to: '/review', label: 'Ôn tập', icon: RotateCw },
  { to: '/ai', label: 'Gia sư AI', icon: Sparkles },
];

const EMPTY_SRS_CARDS: never[] = [];

export function AppShell({ children, topbarControls, breadcrumb }: AppShellProps) {
  const activeLang = useAppStore((s) => s.data.activeLang);
  const srsCards = useAppStore((s) => s.data.srsByLang[activeLang] ?? EMPTY_SRS_CARDS);
  const zenMode = useAppStore((s) => s.zenMode);
  const setZenMode = useAppStore((s) => s.setZenMode);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);
  const quickLookupOpen = useAppStore((s) => s.quickLookupOpen);
  const setQuickLookupOpen = useAppStore((s) => s.setQuickLookupOpen);
  const aiSettingsOpen = useAppStore((s) => s.aiSettingsOpen);
  const setAiSettingsOpen = useAppStore((s) => s.setAiSettingsOpen);
  const authModalOpen = useAppStore((s) => s.authModalOpen);
  const setAuthModalOpen = useAppStore((s) => s.setAuthModalOpen);
  const currentUser = useAppStore((s) => s.currentUser);
  const aiSettingsKey = useAppStore((s) => s.data.aiSettings?.geminiApiKey ?? '');
  const [aiMode, setAiMode] = useState<AiConnectionMode>('none');
  const speechFallbackNotice = useAppStore((s) => s.speechFallbackNotice);
  const setSpeechFallbackNotice = useAppStore((s) => s.setSpeechFallbackNotice);
  const storageWarning = useAppStore((s) => s.storageWarning);
  const toast = useAppStore((s) => s.toast);

  const location = useLocation();

  useEffect(() => {
    inspectVocab(null);
    speechService.stop();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, activeLang, inspectVocab]);
  const plugin = getLanguagePlugin(activeLang);
  const navItems = activeLang === 'en' ? NAV_ITEMS_EN : NAV_ITEMS_BASE;
  const dueCount = srsCards.filter((card) => isCardDue(card)).length;

  const isComingSoon = plugin.meta.status === 'coming_soon';
  const showSidebar = !zenMode;

  useEffect(() => {
    let active = true;
    void getAiConnectionMode().then((m) => {
      if (active) setAiMode(m);
    });
    return () => {
      active = false;
    };
  }, [activeLang, isComingSoon, currentUser?.id, aiSettingsKey]);

  useEffect(() => {
    if (activeLang !== 'en' || isComingSoon) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickLookupOpen(!useAppStore.getState().quickLookupOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeLang, isComingSoon, setQuickLookupOpen]);

  return (
    <div className="min-h-dvh flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Slim Editorial Sidebar (240px) */}
      {showSidebar && (
        <aside
          aria-label="Điều hướng chính"
          className="hidden md:flex md:flex-col md:w-[240px] md:shrink-0 md:sticky md:top-0 md:h-dvh border-r border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
        >
          {/* Brand Header */}
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center justify-between px-1 mb-3.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-[var(--accent-primary)] text-[var(--accent-primary)] font-editorial text-[12px] font-semibold leading-none"
                >
                  N
                </span>
                <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                  New Language
                </span>
              </div>
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                MVP
              </span>
            </div>

            <LanguageSwitcher />
          </div>

          {/* Primary Destinations */}
          <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
            {navItems.map(({ to, label, icon: Icon }) => {
              const isReview = to === '/review';
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-[6px] text-[13.5px] font-medium transition-colors duration-150',
                      isComingSoon
                        ? 'text-[var(--text-tertiary)] opacity-55 pointer-events-none'
                        : isActive
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                          : 'text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={cn(
                            'w-4 h-4 shrink-0',
                            isActive && !isComingSoon ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
                          )}
                          strokeWidth={1.6}
                        />
                        <span>{label}</span>
                      </span>
                      {isReview && !isComingSoon && dueCount > 0 && (
                        <span className="font-mono-meta text-[11px] font-medium px-1.5 py-0.5 rounded-[4px] bg-[var(--accent-tint)] text-[var(--accent-primary)] leading-none">
                          {dueCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Subtle Footer Controls */}
          <div className="p-3 border-t border-[var(--border-subtle)] space-y-0.5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={currentUser ? `Tài khoản ${currentUser.displayName}` : 'Đăng nhập tài khoản'}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-[13px] font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer mb-1.5"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-tint)] text-[var(--accent-primary)] text-[10px] font-bold shrink-0 uppercase">
                  {currentUser ? currentUser.displayName.slice(0, 2) : <User className="w-3 h-3" />}
                </span>
                <span className="truncate">
                  {currentUser ? currentUser.displayName : 'Đăng nhập / Lưu tiến trình'}
                </span>
              </span>
              {currentUser && (
                <span className="w-2 h-2 rounded-full bg-[var(--semantic-success)] shrink-0" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setAiSettingsOpen(true)}
              aria-label="Mở Cài đặt và API Key Gemini"
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.5} />
                <span>Cài đặt · Gemini AI</span>
              </span>
              <span
                className={cn(
                  'w-2 h-2 rounded-full shrink-0',
                  aiMode !== 'none' ? 'bg-[var(--semantic-success)]' : 'bg-[var(--border-strong)]'
                )}
              />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Keyboard className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.5} />
                <span>Phím tắt & Sao lưu</span>
              </span>
              <span className="font-mono-meta text-[11px] text-[var(--text-tertiary)]">?</span>
            </button>
          </div>
        </aside>
      )}

      {/* Center + Right Split Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Sticky Topbar (52px — well under 12% viewport height) */}
        <header className="sticky top-0 z-20 h-[52px] shrink-0 px-3 md:px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-[4px] flex items-center justify-between gap-2 md:gap-3">
          <div className="flex items-center gap-2 md:gap-3 min-w-0 shrink-0 md:shrink">
            <div className="md:hidden w-[124px] sm:w-[156px] shrink-0">
              <LanguageSwitcher compact />
            </div>

            {zenMode && (
              <button
                type="button"
                onClick={() => setZenMode(false)}
                className="text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 py-1 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
              >
                ← Thoát Zen
              </button>
            )}

            <div className="hidden md:flex items-center gap-2 text-[12.5px] text-[var(--text-tertiary)] truncate">
              <span className="font-medium text-[var(--text-secondary)]">{plugin.meta.nameVi}</span>
              <span>/</span>
              <span className="truncate text-[var(--text-primary)] font-medium">
                {isComingSoon
                  ? 'Lộ trình dự kiến'
                  : breadcrumb ??
                    navItems.find((i) => i.to === location.pathname)?.label ??
                    'Bàn học'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0 flex-1 justify-end overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setAiSettingsOpen(true)}
              aria-label="Cài đặt Gia sư Gemini AI"
              title="Cài đặt API Key & chọn Model Gemini AI"
              className="tactile-press inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.7} />
              <span className="hidden sm:inline">Cài đặt AI</span>
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  aiMode !== 'none' ? 'bg-[var(--semantic-success)]' : 'bg-[var(--border-strong)]'
                )}
              />
            </button>
            {activeLang === 'en' && !isComingSoon && (
              <button
                type="button"
                onClick={() => setQuickLookupOpen(true)}
                aria-label="Tra nhanh Từ điển Tiếng Anh"
                title="Tra nhanh 8.648 từ CEFR & Phrasal Verbs (Ctrl+K)"
                className="tactile-press inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.7} />
                <span>Tra từ</span>
                <span className="hidden lg:inline font-mono-meta text-[10px] px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-tertiary)]">
                  Ctrl K
                </span>
              </button>
            )}
            {!isComingSoon && topbarControls}
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={currentUser ? `Quản lý tài khoản ${currentUser.displayName}` : 'Đăng nhập tài khoản'}
              title={currentUser ? `Đang đăng nhập: ${currentUser.displayName}` : 'Đăng nhập để lưu tiến trình riêng'}
              className="tactile-press inline-flex items-center gap-1.5 h-8 px-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.7} />
              <span className="hidden sm:inline max-w-[96px] truncate">
                {currentUser ? currentUser.displayName : 'Đăng nhập'}
              </span>
              {currentUser && <span className="w-2 h-2 rounded-full bg-[var(--semantic-success)]" />}
            </button>
          </div>
        </header>

        {/* Non-blocking System Notices (Audio Fallback or Storage Warning) */}
        {(speechFallbackNotice || storageWarning) && (
          <div className="px-4 md:px-6 py-2.5 bg-[var(--semantic-warning-tint)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 text-[12.5px] text-[var(--semantic-warning)]">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="truncate">{speechFallbackNotice ?? storageWarning}</span>
            </div>
            {speechFallbackNotice && (
              <button
                type="button"
                onClick={() => setSpeechFallbackNotice(null)}
                aria-label="Ẩn thông báo âm thanh"
                className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Main Canvas + Collapsible Linguistic Inspector */}
        <div className="flex-1 flex min-h-0">
          <main className="flex-1 min-w-0 pb-24 md:pb-12">
            {isComingSoon ? <ComingSoonPreview meta={plugin.meta} /> : children}
          </main>

          {!isComingSoon && <InspectorSlot />}
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      {!zenMode && (
        <nav
          aria-label="Điều hướng di động"
          className={cn(
            'md:hidden fixed inset-x-0 bottom-0 z-20 min-h-[58px] pb-[env(safe-area-inset-bottom)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 grid',
            navItems.length === 7 ? 'grid-cols-7' : navItems.length === 6 ? 'grid-cols-6' : 'grid-cols-5'
          )}
        >
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-1 text-[10px] sm:text-[10.5px] font-medium transition-colors',
                  isComingSoon
                    ? 'opacity-40 pointer-events-none text-[var(--text-tertiary)]'
                    : isActive
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-tertiary)]'
                )
              }
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="leading-none truncate max-w-full">{label}</span>
            </NavLink>
          ))}
        </nav>
      )}

      {/* Subtle Editorial Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="editorial-card-fade fixed bottom-20 md:bottom-5 right-5 z-50 px-3.5 py-2.5 rounded-[8px] bg-[#1C1917] text-[#F2EFE9] border border-[#2E2B28] text-[13px] shadow-md max-w-[320px]"
        >
          {toast.message}
        </div>
      )}

      <ShortcutsModal />
      <AuthAccountModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <AiSettingsModal
        open={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
        onStatusChange={setAiMode}
      />
      {activeLang === 'en' && (
        <EnglishQuickLookupModal
          open={quickLookupOpen}
          onClose={() => setQuickLookupOpen(false)}
        />
      )}
    </div>
  );
}
