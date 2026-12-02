import type { MorphemePart, SyllablePart } from '@core/domain/types';
import { cn } from '@shared/cn';

interface StressPatternBarProps {
  syllables: SyllablePart[];
  compact?: boolean;
  className?: string;
}

export function StressPatternBar({ syllables, compact = false, className }: StressPatternBarProps) {
  return (
    <div
      aria-label="Nhịp trọng âm từ"
      className={cn(
        'inline-flex items-end gap-2 px-3 py-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]',
        compact && 'px-2.5 py-1.5 gap-1.5',
        className
      )}
    >
      {syllables.map((syl, idx) => (
        <div key={`${syl.text}-${idx}`} className="flex flex-col items-center gap-1">
          <span
            aria-hidden="true"
            className={cn(
              'rounded-full',
              syl.stressed
                ? 'w-2 h-2 bg-[var(--accent-primary)]'
                : 'w-1.5 h-1.5 bg-[var(--border-strong)] mb-[1px]'
            )}
          />
          <span
            className={cn(
              'font-mono-meta leading-none',
              compact ? 'text-[11px]' : 'text-[12px]',
              syl.stressed
                ? 'font-semibold text-[var(--accent-primary)] uppercase'
                : 'text-[var(--text-tertiary)]'
            )}
          >
            {syl.text}
          </span>
        </div>
      ))}
    </div>
  );
}

interface MorphemeAnatomyListProps {
  morphemes: MorphemePart[];
}

const ROLE_LABELS: Record<MorphemePart['role'], string> = {
  prefix: 'Tiền tố',
  root: 'Gốc từ',
  suffix: 'Hậu tố',
};

export function MorphemeAnatomyList({ morphemes }: MorphemeAnatomyListProps) {
  return (
    <div className="space-y-2">
      {/* Horizontal Structural Pill Formula */}
      <div className="flex flex-wrap items-center gap-1.5">
        {morphemes.map((part, idx) => (
          <div key={`${part.piece}-${idx}`} className="flex items-center gap-1.5">
            <span
              className={cn(
                'font-mono-meta px-2 py-1 rounded-[5px] border text-[12px] font-medium',
                part.role === 'root'
                  ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] font-semibold'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)]'
              )}
            >
              {part.piece}
            </span>
            {idx < morphemes.length - 1 && (
              <span className="font-mono-meta text-[11px] text-[var(--text-tertiary)]">+</span>
            )}
          </div>
        ))}
      </div>

      {/* Meaning Breakdown Rows */}
      <div className="space-y-1.5">
        {morphemes.map((part, idx) => (
          <div
            key={`${part.piece}-row-${idx}`}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[12.5px]"
          >
            <div className="min-w-0">
              <span className="font-mono-meta font-semibold text-[var(--text-primary)]">
                {part.piece}
              </span>
              <span className="text-[var(--text-secondary)]"> — {part.meaningVi}</span>
              {part.origin && (
                <span className="text-[11px] text-[var(--text-tertiary)]"> ({part.origin})</span>
              )}
            </div>
            <span
              className={cn(
                'text-[10px] uppercase tracking-[0.05em] shrink-0 font-semibold',
                part.role === 'root' ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
              )}
            >
              {ROLE_LABELS[part.role]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
