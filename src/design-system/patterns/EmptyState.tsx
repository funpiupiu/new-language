import type { ReactNode } from 'react';

interface EmptyStateProps {
  glyph: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ glyph, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-[var(--border-subtle)] rounded-[10px] bg-[var(--bg-surface)]">
      <div
        aria-hidden="true"
        className="w-16 h-16 mb-5 flex items-center justify-center border border-[var(--border-strong)] rounded-[8px] bg-[var(--bg-canvas)] relative"
      >
        <span className="font-hanzi-kai text-[32px] leading-none text-[var(--text-tertiary)] select-none">
          {glyph}
        </span>
      </div>
      <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">{title}</h2>
      <p className="mt-2 max-w-[400px] text-[14px] text-[var(--text-secondary)] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
