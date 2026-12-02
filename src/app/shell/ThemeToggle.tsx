import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type RenderedScheme = 'light' | 'dark';

function getSystemScheme(): RenderedScheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredOverride(): RenderedScheme | null {
  try {
    const val = window.localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaColorScheme(override: RenderedScheme | null): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = override ?? 'light dark';
  }
}

/**
 * Two-state editorial theme toggle following modern-web-guidance (dark-mode-toggle):
 * - Syncs with <meta name="color-scheme"> so CSS light-dark() and native UI update atomically.
 * - Removes localStorage override when toggling back to the current system preference
 *   instead of invisibly pinning against future OS transitions.
 * - Listens for cross-tab storage synchronization.
 */
export function ThemeToggle() {
  const [rendered, setRendered] = useState<RenderedScheme>(() => getStoredOverride() ?? getSystemScheme());

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');

    const syncFromSystem = () => {
      const stored = getStoredOverride();
      setRendered(stored ?? getSystemScheme());
    };

    const syncFromStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return;
      const stored = getStoredOverride();
      applyMetaColorScheme(stored);
      setRendered(stored ?? getSystemScheme());
    };

    media?.addEventListener?.('change', syncFromSystem);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      media?.removeEventListener?.('change', syncFromSystem);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  const handleToggle = () => {
    const target: RenderedScheme = rendered === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();
    const nextOverride = target === system ? null : target;

    try {
      if (nextOverride) {
        window.localStorage.setItem('color-scheme', nextOverride);
      } else {
        window.localStorage.removeItem('color-scheme');
      }
    } catch {
      // Still apply visual override for the active session
    }

    applyMetaColorScheme(nextOverride);
    setRendered(target);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={rendered === 'dark' ? 'Chuyển sang chế độ Giấy Tuyên (Sáng)' : 'Chuyển sang chế độ Nghiên Mực (Tối)'}
      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
    >
      <span className="flex items-center gap-2.5">
        {rendered === 'dark' ? (
          <Sun className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.5} />
        ) : (
          <Moon className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.5} />
        )}
        <span>{rendered === 'dark' ? 'Nghiên Mực' : 'Giấy Tuyên'}</span>
      </span>
      <span className="text-[11px] text-[var(--text-tertiary)]">
        {rendered === 'dark' ? 'Tối' : 'Sáng'}
      </span>
    </button>
  );
}
