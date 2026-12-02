import type { EnglishSegment, ReadingFontScale } from '@core/domain/types';
import { cn } from '@shared/cn';

interface EnglishWordTokenProps {
  segment: EnglishSegment;
  showIpa: boolean;
  highlightCollocations: boolean;
  fontScale?: ReadingFontScale;
  serifProse?: boolean;
  selected?: boolean;
  onInspect?: (vocabId: string) => void;
}

const scaleStyles: Record<ReadingFontScale, { text: string; ipa: string; slotH: string }> = {
  sm: { text: 'text-[16px] leading-[1.55]', ipa: 'text-[10.5px] leading-[13px]', slotH: 'h-[14px]' },
  md: { text: 'text-[18px] leading-[1.55]', ipa: 'text-[11px] leading-[14px]', slotH: 'h-[15px]' },
  lg: { text: 'text-[20px] leading-[1.52]', ipa: 'text-[12px] leading-[15px]', slotH: 'h-[16px]' },
};

export function EnglishWordToken({
  segment,
  showIpa,
  highlightCollocations,
  fontScale = 'md',
  serifProse = true,
  selected = false,
  onInspect,
}: EnglishWordTokenProps) {
  const { text, ipa, slotH } = scaleStyles[fontScale];
  const proseFont = serifProse ? 'font-editorial tracking-[-0.005em]' : 'font-sans';

  if (segment.isPunctuation) {
    return (
      <span className="inline-flex flex-col items-start justify-end -ml-1 mr-1">
        {showIpa && <span aria-hidden="true" className={cn(slotH, 'block')} />}
        <span lang="en" className={cn(proseFont, text, 'text-[var(--text-secondary)]')}>
          {segment.text}
        </span>
      </span>
    );
  }

  const clickable = Boolean(segment.vocabId && onInspect);
  const showCollocationStyle = Boolean(highlightCollocations && segment.isCollocation);

  const inner = (
    <>
      {showIpa && (
        <span
          aria-hidden={!segment.ipa}
          className={cn(
            'font-pinyin block text-center text-[var(--accent-primary)] font-medium whitespace-nowrap',
            ipa,
            slotH,
            !segment.ipa && 'opacity-0 select-none'
          )}
        >
          {segment.ipa ?? '·'}
        </span>
      )}
      <span
        lang="en"
        className={cn(
          proseFont,
          text,
          'text-[var(--text-primary)]',
          showCollocationStyle && 'text-[var(--accent-primary)] font-medium'
        )}
      >
        {segment.text}
      </span>
    </>
  );

  if (clickable && segment.vocabId) {
    return (
      <button
        type="button"
        onClick={() => onInspect?.(segment.vocabId!)}
        aria-pressed={selected}
        aria-label={`Tra cứu từ tiếng Anh ${segment.text}`}
        className={cn(
          'inline-flex flex-col items-center justify-end px-1 rounded-[4px] border-b transition-colors duration-150 cursor-pointer',
          selected
            ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
            : showCollocationStyle
              ? 'bg-[var(--accent-tint)]/75 border-[var(--accent-border)] hover:border-[var(--accent-primary)]'
              : 'border-dashed border-[var(--border-strong)]/70 hover:bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)]'
        )}
      >
        {inner}
      </button>
    );
  }

  return (
    <span className="inline-flex flex-col items-center justify-end">
      {inner}
    </span>
  );
}
