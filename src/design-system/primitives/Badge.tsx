import type { HTMLAttributes } from 'react';
import { cn } from '@shared/cn';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'outline';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  accent: 'bg-[var(--accent-tint)] text-[var(--accent-primary)] border-[var(--accent-border)]',
  success: 'bg-[var(--semantic-success-tint)] text-[var(--semantic-success)] border-transparent',
  warning: 'bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)] border-transparent',
  outline: 'bg-transparent text-[var(--text-tertiary)] border-[var(--border-subtle)]',
};

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold tracking-[0.04em] uppercase leading-4',
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
