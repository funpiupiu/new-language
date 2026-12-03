import { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import type { AudioRate } from '@core/domain/types';
import { speechService } from '@core/speech/speechService';
import { useAppStore } from '@core/stores/useAppStore';
import { cn } from '@shared/cn';

interface AudioTriggerProps {
  text: string;
  locale?: string;
  rate?: AudioRate;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function AudioTrigger({
  text,
  locale = 'zh-CN',
  rate,
  label,
  compact = false,
  className,
}: AudioTriggerProps) {
  const [speaking, setSpeaking] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const activeLang = useAppStore((s) => s.data.activeLang);
  const langPrefs = useAppStore((s) => s.data.prefsByLang[s.data.activeLang]);
  const setSpeechFallbackNotice = useAppStore((s) => s.setSpeechFallbackNotice);

  const effectiveRate = rate ?? langPrefs?.audioRate ?? 1.0;
  const effectiveLocale =
    locale.toLowerCase().startsWith('en') && activeLang === 'en'
      ? langPrefs?.englishAccent ?? locale
      : locale;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (speaking) {
      abortRef.current?.abort();
      speechService.stop();
      setSpeaking(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setSpeaking(true);

    const res = await speechService.speakAndWait(text, effectiveLocale, effectiveRate, controller.signal);
    if (!controller.signal.aborted) {
      if (!res.ok && !res.aborted && res.fallbackMessage) {
        setSpeechFallbackNotice(res.fallbackMessage);
      } else if (res.ok) {
        setSpeechFallbackNotice(null);
      }
      setSpeaking(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-label={speaking ? 'Dừng phát âm' : label ? `Phát âm: ${label}` : `Phát âm ${text}`}
      title={speaking ? 'Nhấn để dừng' : label ?? `Nghe phát âm (${effectiveLocale} · ${effectiveRate}x)`}
      className={cn(
        'tactile-press inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-tint)] transition-colors duration-150 cursor-pointer',
        compact ? 'h-8 w-8 sm:h-7 sm:w-7 p-0' : 'h-9 sm:h-8 px-2.5 text-[12px] font-medium',
        speaking && 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-primary)]',
        className
      )}
    >
      {speaking ? (
        <Square className="w-3 h-3 shrink-0 fill-current" strokeWidth={1.6} />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
      )}
      {!compact && label && <span>{speaking ? 'Đang đọc' : label}</span>}
    </button>
  );
}
