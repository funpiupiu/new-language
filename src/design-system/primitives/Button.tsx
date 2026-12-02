import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@shared/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'subtle';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent-primary)] text-[var(--accent-on)] border border-transparent hover:bg-[var(--accent-hover)]',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]',
  subtle:
    'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-transparent hover:bg-[var(--bg-muted)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-[13px] gap-1.5 rounded-[6px]',
  md: 'h-9 px-3.5 text-[13px] gap-2 rounded-[6px]',
  lg: 'h-10 px-4 text-[14px] gap-2 rounded-[6px]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'tactile-press inline-flex items-center justify-center font-medium select-none cursor-pointer transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
