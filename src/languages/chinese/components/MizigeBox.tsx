import { cn } from '@shared/cn';
import type { ToneNumber } from '@core/domain/types';

interface MizigeBoxProps {
  glyph: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: ToneNumber;
  showToneColor?: boolean;
  strokeCount?: number;
  className?: string;
}

const sizeMap = {
  sm: { box: 'w-16 h-16', text: 'text-[38px]' },
  md: { box: 'w-24 h-24', text: 'text-[56px]' },
  lg: { box: 'w-32 h-32', text: 'text-[76px]' },
};

export function MizigeBox({
  glyph,
  size = 'md',
  tone,
  showToneColor = false,
  strokeCount,
  className,
}: MizigeBoxProps) {
  const { box, text } = sizeMap[size];
  const toneClass = showToneColor && tone ? `tone-${tone}` : 'text-[var(--text-primary)]';

  return (
    <div
      className={cn(
        'relative shrink-0 aspect-square rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] flex items-center justify-center overflow-hidden select-none',
        box,
        className
      )}
    >
      {/* Architectural 米字格 (Mizi-ge) Guide Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <line
          x1="50"
          y1="0"
          x2="50"
          y2="100"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="0"
          y1="50"
          x2="100"
          y2="50"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="0"
          y1="0"
          x2="100"
          y2="100"
          stroke="var(--border-subtle)"
          strokeWidth="0.75"
          strokeDasharray="2 4"
          opacity="0.75"
        />
        <line
          x1="100"
          y1="0"
          x2="0"
          y2="100"
          stroke="var(--border-subtle)"
          strokeWidth="0.75"
          strokeDasharray="2 4"
          opacity="0.75"
        />
      </svg>

      <span
        lang="zh-Hans"
        className={cn('font-hanzi-kai relative z-10 leading-none font-normal', text, toneClass)}
      >
        {glyph}
      </span>

      {typeof strokeCount === 'number' && (
        <span className="font-mono-meta absolute bottom-1 right-1.5 z-10 text-[10px] text-[var(--text-tertiary)] leading-none">
          {strokeCount} nét
        </span>
      )}
    </div>
  );
}
