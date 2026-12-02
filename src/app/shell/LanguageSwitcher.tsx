import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { LANGUAGE_LIST, getLanguagePlugin } from '@langs/registry';
import { useAppStore } from '@core/stores/useAppStore';
import { cn } from '@shared/cn';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const activeLang = useAppStore((s) => s.data.activeLang);
  const setActiveLang = useAppStore((s) => s.setActiveLang);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = getLanguagePlugin(activeLang).meta;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Chọn ngôn ngữ học (đang chọn ${current.nameVi})`}
        className={cn(
          'w-full flex items-center justify-between gap-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors duration-150 cursor-pointer text-left',
          compact ? 'px-2.5 py-1.5' : 'px-3 py-2.5'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-[6px] bg-[var(--accent-tint)] border border-[var(--accent-border)] text-[var(--accent-primary)] font-hanzi text-[14px] font-semibold flex items-center justify-center shrink-0"
          >
            {current.sealGlyph}
          </span>
          <div className="min-w-0">
            <div className="text-[13.5px] font-semibold text-[var(--text-primary)] leading-tight truncate">
              {current.nameVi}
            </div>
            {!compact && (
              <div className="text-[11px] text-[var(--text-tertiary)] leading-tight mt-0.5 truncate">
                {current.nativeName} · {current.proficiencyScale}
              </div>
            )}
          </div>
        </div>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-[var(--text-tertiary)] shrink-0 transition-transform duration-150',
            open && 'rotate-180'
          )}
          strokeWidth={1.5}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Danh sách 4 ngôn ngữ"
          className="editorial-card-fade absolute left-0 right-0 mt-1.5 z-50 min-w-[232px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-[0_12px_32px_rgba(20,19,18,0.12)]"
        >
          <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
            Lộ trình 4 Ngoại ngữ
          </div>
          {LANGUAGE_LIST.map(({ meta }) => {
            const isSelected = meta.code === activeLang;
            return (
              <button
                key={meta.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveLang(meta.code);
                  setOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-left transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'hover:bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.accentHexLight }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-medium text-[var(--text-primary)]">
                        {meta.nameVi}
                      </span>
                      <span className="text-[11px] text-[var(--text-tertiary)]">{meta.nativeName}</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-tertiary)]">
                      {meta.status === 'active' ? `${meta.proficiencyScale} · Sẵn sàng` : `${meta.proficiencyScale} · Sắp mở`}
                    </div>
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
