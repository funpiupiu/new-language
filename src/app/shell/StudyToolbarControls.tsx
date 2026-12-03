import { Maximize2, Minimize2 } from 'lucide-react';
import { useAppStore } from '@core/stores/useAppStore';
import { cn } from '@shared/cn';

interface StudyToolbarControlsProps {
  showFontScale?: boolean;
  showZen?: boolean;
  audioOnly?: boolean;
}

export function StudyToolbarControls({
  showFontScale = true,
  showZen = true,
  audioOnly = false,
}: StudyToolbarControlsProps) {
  const activeLang = useAppStore((s) => s.data.activeLang);
  const prefs = useAppStore((s) => s.data.prefsByLang[s.data.activeLang]);
  const togglePinyin = useAppStore((s) => s.togglePinyin);
  const toggleToneColors = useAppStore((s) => s.toggleToneColors);
  const toggleTranslation = useAppStore((s) => s.toggleTranslation);
  const cycleReadingFontScale = useAppStore((s) => s.cycleReadingFontScale);
  const setAudioRate = useAppStore((s) => s.setAudioRate);
  const setEnglishAccent = useAppStore((s) => s.setEnglishAccent);
  const zenMode = useAppStore((s) => s.zenMode);
  const toggleZenMode = useAppStore((s) => s.toggleZenMode);

  const isEnglish = activeLang === 'en';
  const accent = prefs.englishAccent ?? 'en-US';
  const phoneticLabel = isEnglish ? 'IPA' : 'Pinyin';
  const phoneticTitle = isEnglish
    ? 'Ẩn / hiện phiên âm IPA trên từ khóa (Phím P)'
    : 'Ẩn / hiện Pinyin (Phím P)';
  const highlightLabel = isEnglish ? 'Cụm từ' : 'Thanh điệu';
  const highlightTitle = isEnglish
    ? 'Đánh dấu cụm từ tự nhiên / Collocations (Phím T)'
    : 'Bật / tắt màu 4 Thanh điệu (Phím T)';

  const fontLabel =
    prefs.readingFontScale === 'sm' ? 'A-' : prefs.readingFontScale === 'lg' ? 'A+' : 'A';

  const pillClass = (active: boolean) =>
    cn(
      'tactile-press inline-flex items-center gap-1 sm:gap-1.5 h-8 px-2 sm:px-2.5 rounded-[6px] border text-[11.5px] sm:text-[12px] font-medium transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap',
      active
        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
    );

  return (
    <div role="toolbar" aria-label="Tùy chỉnh hiển thị học thuật" className="flex items-center gap-1 sm:gap-1.5 shrink-0">
      {isEnglish && (
        <>
          <button
            type="button"
            onClick={() => setEnglishAccent(accent === 'en-US' ? 'en-GB' : 'en-US')}
            aria-label={`Đổi giọng đọc Tiếng Anh (hiện tại ${accent === 'en-US' ? 'US' : 'UK'})`}
            title="Chuyển giọng đọc Anh–Mỹ (US) / Anh–Anh (UK)"
            className="tactile-press font-mono-meta inline-flex items-center justify-center h-8 px-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-tint)] transition-colors cursor-pointer"
          >
            {accent === 'en-US' ? 'US' : 'UK'}
          </button>

          <button
            type="button"
            onClick={() => {
              const nextRate = prefs.audioRate === 0.75 ? 1.0 : prefs.audioRate === 1.0 ? 1.15 : 0.75;
              setAudioRate(nextRate);
            }}
            aria-label={`Đổi tốc độ đọc (hiện tại ${prefs.audioRate}x)`}
            title="Chuyển tốc độ phát âm (0.75× chậm · 1.0× tự nhiên · 1.15× nhanh C1)"
            className="tactile-press font-mono-meta inline-flex items-center justify-center h-8 px-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {prefs.audioRate === 0.75 ? '0.75×' : prefs.audioRate === 1.15 ? '1.15×' : '1.0×'}
          </button>
        </>
      )}

      {!audioOnly && (
        <>
          <button
            type="button"
            onClick={togglePinyin}
            aria-pressed={prefs.showPinyin}
            title={phoneticTitle}
            className={pillClass(prefs.showPinyin)}
          >
            <span>{phoneticLabel}</span>
            <span className="hidden sm:inline font-mono-meta text-[10px] opacity-70">P</span>
          </button>

          <button
            type="button"
            onClick={toggleToneColors}
            aria-pressed={prefs.showToneColors}
            title={highlightTitle}
            className={pillClass(prefs.showToneColors)}
          >
            <span>{highlightLabel}</span>
            <span className="hidden sm:inline font-mono-meta text-[10px] opacity-70">T</span>
          </button>

          <button
            type="button"
            onClick={toggleTranslation}
            aria-pressed={prefs.showTranslation}
            title="Ẩn / hiện bản dịch Tiếng Việt (Phím V)"
            className={pillClass(prefs.showTranslation)}
          >
            <span>Dịch</span>
            <span className="hidden sm:inline font-mono-meta text-[10px] opacity-70">V</span>
          </button>

          {showFontScale && (
            <button
              type="button"
              onClick={cycleReadingFontScale}
              title="Đổi cỡ chữ đọc"
              className="tactile-press inline-flex items-center justify-center h-8 w-8 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-semibold text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {fontLabel}
            </button>
          )}

          {showZen && (
            <button
              type="button"
              onClick={toggleZenMode}
              aria-pressed={zenMode}
              title={zenMode ? 'Thoát chế độ tập trung (Esc)' : 'Chế độ đọc tập trung Zen'}
              className={cn(
                'hidden md:inline-flex items-center justify-center h-8 w-8 rounded-[6px] border transition-colors cursor-pointer',
                zenMode
                  ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              )}
            >
              {zenMode ? (
                <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
}
