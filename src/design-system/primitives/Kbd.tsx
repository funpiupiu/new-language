import type { ReactNode } from 'react';
import { cn } from '@shared/cn';

interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      className={cn(
        'font-mono-meta inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-medium leading-none rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-tertiary)]',
        className
      )}
    >
      {children}
    </kbd>
  );
}
