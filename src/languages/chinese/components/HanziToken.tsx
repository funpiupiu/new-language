import type { HanziFontMode, ReadingFontScale, SegmentedToken } from '@core/domain/types';
import { cn } from '@shared/cn';

interface HanziTokenProps {
  token: SegmentedToken;
  showPinyin: boolean;
  showToneColors: boolean;
  fontScale?: ReadingFontScale;
  fontMode?: HanziFontMode;
  selected?: boolean;
  onInspect?: (vocabId: string) => void;
}

const scaleStyles: Record<ReadingFontScale, { hanzi: string; pinyin: string; slotH: string }> = {
  sm: { hanzi: 'text-[20px] leading-[1.3]', pinyin: 'text-[11px] leading-[14px]', slotH: 'h-[15px]' },
  md: { hanzi: 'text-[24px] leading-[1.3]', pinyin: 'text-[12px] leading-[15px]', slotH: 'h-[16px]' },
  lg: { hanzi: 'text-[28px] leading-[1.28]', pinyin: 'text-[13px] leading-[16px]', slotH: 'h-[18px]' },
};

const fontModeClasses: Record<HanziFontMode, string> = {
  serif: 'font-hanzi',
  sans: 'font-hanzi-sans',
  kai: 'font-hanzi-kai',
};

export function HanziToken({
  token,
  showPinyin,
  showToneColors,
  fontScale = 'md',
  fontMode = 'serif',
  selected = false,
  onInspect,
}: HanziTokenProps) {
  const { hanzi, pinyin, slotH } = scaleStyles[fontScale];
  const fontClass = fontModeClasses[fontMode];

  if (token.isPunctuation) {
    return (
      <span className="inline-flex flex-col items-start justify-end select-text">
        <span aria-hidden="true" className={cn(slotH, 'block')} />
        <span lang="zh-Hans" className={cn(fontClass, hanzi, 'text-[var(--text-secondary)] pr-0.5')}>
          {token.surface}
        </span>
      </span>
    );
  }

  const chars = Array.from(token.surface);
  const clickable = Boolean(token.vocabId && onInspect);

  const inner = (
    <>
      <span
        aria-hidden={!showPinyin}
        className={cn(
          'font-pinyin block text-center tracking-[0.015em] font-medium transition-opacity duration-150',
          pinyin,
          slotH,
          showPinyin ? 'opacity-100' : 'opacity-0 select-none',
          showToneColors && token.tones && token.tones.length === 1
            ? `tone-${token.tones[0]}`
            : 'text-[var(--text-tertiary)]'
        )}
      >
        {token.pinyin ?? ''}
      </span>

      <span
        lang="zh-Hans"
        className={cn(
          fontClass,
          hanzi,
          'tracking-[0.04em] inline-flex items-baseline',
          !showToneColors && 'text-[var(--text-primary)]'
        )}
      >
        {chars.map((char, idx) => {
          const tone = token.tones?.[idx];
          return (
            <span
              key={`${char}-${idx}`}
              className={cn(showToneColors && tone ? `tone-${tone}` : undefined)}
            >
              {char}
            </span>
          );
        })}
      </span>
    </>
  );

  if (clickable && token.vocabId) {
    return (
      <button
        type="button"
        onClick={() => onInspect?.(token.vocabId!)}
        aria-pressed={selected}
        aria-label={`Tra cứu từ ${token.surface}${token.pinyin ? ` (${token.pinyin})` : ''}`}
        className={cn(
          'inline-flex flex-col items-center justify-end px-1 py-0.5 rounded-[5px] transition-colors duration-150 cursor-pointer border-b border-transparent',
          selected
            ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
            : 'hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
        )}
      >
        {inner}
      </button>
    );
  }

  return (
    <span className="inline-flex flex-col items-center justify-end px-0.5 py-0.5">
      {inner}
    </span>
  );
}
