import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { CHINESE_GRADED_TEXTS } from '@langs/chinese/data/readings';
import { HanziToken } from '@langs/chinese/components/HanziToken';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import type { HanziFontMode } from '@core/domain/types';
import { EnglishGradedReader } from '@langs/english/views/EnglishGradedReader';
import { cn } from '@shared/cn';

const FONT_MODES: Array<{ id: HanziFontMode; label: string }> = [
  { id: 'serif', label: 'Minh thể' },
  { id: 'kai', label: 'Khải thể' },
  { id: 'sans', label: 'Không chân' },
];

export function GradedReaderPage() {
  const activeLang = useAppStore((s) => s.data.activeLang);
  if (activeLang === 'en') {
    return <EnglishGradedReader />;
  }
  return <ChineseGradedReader />;
}

function ChineseGradedReader() {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefs = useAppStore((s) => s.data.prefsByLang.zh);
  const inspectedVocabId = useAppStore((s) => s.inspectedVocabId);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const setHanziFontMode = useAppStore((s) => s.setHanziFontMode);

  const selectedId = searchParams.get('text') ?? CHINESE_GRADED_TEXTS[0].id;
  const activeText = useMemo(
    () => CHINESE_GRADED_TEXTS.find((t) => t.id === selectedId) ?? CHINESE_GRADED_TEXTS[0],
    [selectedId]
  );

  const fullStoryText = activeText.paragraphs.map((p) => p.fullText).join(' ');

  return (
    <AppShell
      breadcrumb={`Phòng đọc / ${activeText.code}`}
      topbarControls={<StudyToolbarControls />}
    >
      <div className="mx-auto max-w-[740px] px-5 py-7 md:px-10 md:py-10">
        {/* Compact Story Library Strip */}
        <nav aria-label="Chọn bài đọc phân tầng" className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-7">
          {CHINESE_GRADED_TEXTS.map((item) => {
            const active = item.id === activeText.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchParams({ text: item.id });
                  inspectVocab(null);
                }}
                className={cn(
                  'px-3 py-2.5 rounded-[8px] border text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between',
                  active
                    ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span
                    className={cn(
                      'font-mono-meta text-[11px] font-semibold shrink-0',
                      active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
                    )}
                  >
                    {item.code}
                  </span>
                  <span className="text-[12.5px] font-medium leading-snug line-clamp-1">{item.titleVi}</span>
                </div>
                <div className="mt-1 text-[11px] text-[var(--text-tertiary)]">
                  {item.knownCoveragePercent}% từ quen · {item.estimatedMinutes} phút
                </div>
              </button>
            );
          })}
        </nav>

        {/* Magazine Essay Reading Sheet */}
        <article className="editorial-card-fade rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-8 md:px-11 md:py-11">
          {/* Story Header */}
          <header className="pb-7 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{activeText.levelCode} · {activeText.code}</Badge>
                <Badge tone="success">{activeText.knownCoveragePercent}% từ quen thuộc</Badge>
                <span className="text-[12px] text-[var(--text-tertiary)]">
                  {activeText.characterCount} chữ · {activeText.estimatedMinutes} phút đọc
                </span>
              </div>

              <AudioTrigger text={fullStoryText} label="Nghe cả bài" />
            </div>

            <h1 lang="zh-Hans" className="font-hanzi text-[28px] md:text-[32px] font-medium leading-tight text-[var(--text-primary)]">
              {activeText.titleHanzi}
            </h1>
            {prefs.showPinyin && (
              <p className="font-pinyin text-[13.5px] text-[var(--text-tertiary)] mt-1">
                {activeText.titlePinyin}
              </p>
            )}
            <p className="font-editorial text-[20px] text-[var(--text-secondary)] mt-2">
              {activeText.titleVi}
            </p>
            <p className="mt-3 text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
              {activeText.introVi}
            </p>

            {/* Typography Style Switcher + Interaction Hint */}
            <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-[12px]">
              <span className="text-[var(--text-tertiary)]">
                Chạm vào bất kỳ từ chữ Hán nào để mở bảng Giải phẫu & Lưu SRS bên phải.
              </span>
              <div className="flex items-center gap-1 bg-[var(--bg-canvas)] p-0.5 rounded-[6px] border border-[var(--border-subtle)]">
                {FONT_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setHanziFontMode(mode.id)}
                    className={cn(
                      'px-2 py-1 rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer',
                      prefs.hanziFontMode === mode.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {/* Segmented Chinese Paragraphs */}
          <div className="py-8 space-y-8">
            {activeText.paragraphs.map((paragraph, pIndex) => (
              <section key={paragraph.id} className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-end gap-y-4 gap-x-1 flex-1">
                    {paragraph.tokens.map((token, tIndex) => (
                      <HanziToken
                        key={`${paragraph.id}-${tIndex}-${token.surface}`}
                        token={token}
                        showPinyin={prefs.showPinyin}
                        showToneColors={prefs.showToneColors}
                        fontScale={prefs.readingFontScale}
                        fontMode={prefs.hanziFontMode}
                        selected={Boolean(token.vocabId && inspectedVocabId === token.vocabId)}
                        onInspect={(vocabId) => inspectVocab(vocabId)}
                      />
                    ))}
                  </div>
                  <div className="pt-4 shrink-0">
                    <AudioTrigger
                      text={paragraph.fullText}
                      label={`Đoạn ${pIndex + 1}`}
                      compact
                    />
                  </div>
                </div>

                {prefs.showTranslation && (
                  <p className="editorial-card-fade pl-3.5 border-l-2 border-[var(--accent-border)] text-[14.5px] text-[var(--text-secondary)] leading-relaxed">
                    {paragraph.translationVi}
                  </p>
                )}
              </section>
            ))}
          </div>

          {/* Linguistic Focus Margin Notes (Progressive Disclosure with <details>) */}
          <footer className="pt-6 border-t border-[var(--border-subtle)]">
            <details className="group" open>
              <summary className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)] cursor-pointer select-none list-none">
                <Info className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.7} />
                <span>Điểm nhấn Sư phạm & Từ mở rộng (i+1)</span>
              </summary>
              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeText.focusNotes.map((note) => (
                  <div
                    key={note.term}
                    className="p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                  >
                    <div className="text-[13px] font-semibold text-[var(--text-primary)]">{note.term}</div>
                    <p className="mt-1 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                      {note.noteVi}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          </footer>
        </article>
      </div>
    </AppShell>
  );
}
