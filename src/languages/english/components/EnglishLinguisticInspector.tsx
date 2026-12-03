import { useEffect, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Info, X } from 'lucide-react';
import { useAppStore } from '@core/stores/useAppStore';
import { getResolvedVocabById, resolveVocabByIdAsync } from '@langs/english/data/loader';
import type { EnglishVocabEntry } from '@core/domain/types';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { MorphemeAnatomyList, StressPatternBar } from './MorphemeBox';
import { cn } from '@shared/cn';

export function EnglishLinguisticInspector() {
  const inspectedVocabId = useAppStore((s) => s.inspectedVocabId);
  const inspectedContext = useAppStore((s) => s.inspectedContext);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const audioRate = useAppStore((s) => s.data.prefsByLang.en.audioRate);
  const accent = useAppStore((s) => s.data.prefsByLang.en.englishAccent ?? 'en-US');
  const setAudioRate = useAppStore((s) => s.setAudioRate);

  const syncVocab = inspectedVocabId ? getResolvedVocabById(inspectedVocabId) : null;
  const [asyncVocab, setAsyncVocab] = useState<EnglishVocabEntry | null>(null);

  useEffect(() => {
    let active = true;
    if (!inspectedVocabId || syncVocab) {
      setAsyncVocab(null);
      return;
    }
    void resolveVocabByIdAsync(inspectedVocabId).then((entry) => {
      if (active) setAsyncVocab(entry);
    });
    return () => {
      active = false;
    };
  }, [inspectedVocabId, syncVocab]);

  const vocab = syncVocab ?? asyncVocab;
  if (!vocab) return null;

  const isSaved = srsCards.some((card) => card.vocabId === vocab.id);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => inspectVocab(null)}
        className="fixed inset-0 z-30 bg-black/25 lg:hidden"
      />

      <aside
        aria-label="Bảng giải phẫu Tiếng Anh"
        className={cn(
          'editorial-panel-enter flex flex-col bg-[var(--bg-surface)] border-[var(--border-subtle)]',
          'fixed inset-x-0 bottom-0 z-40 max-h-[64dvh] rounded-t-[14px] border-t shadow-lg',
          'lg:sticky lg:top-[52px] lg:z-auto lg:max-h-none lg:h-[calc(100dvh-52px)] lg:w-[344px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l lg:shadow-none'
        )}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
              Giải phẫu Tiếng Anh
            </span>
            <Badge tone="outline">{vocab.levelCode}</Badge>
            <Badge tone="neutral">{vocab.register}</Badge>
          </div>
          <button
            type="button"
            onClick={() => inspectVocab(null)}
            aria-label="Đóng bảng giải phẫu"
            className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Primary Word + IPA + Audio */}
          <section>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 lang="en" className="font-editorial text-[28px] font-medium leading-[1.18] text-[var(--text-primary)]">
                  {vocab.word}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-pinyin text-[13.5px] text-[var(--text-secondary)]">
                  <span>US {vocab.ipaUs}</span>
                  {vocab.ipaUk && vocab.ipaUk !== vocab.ipaUs && (
                    <span className="text-[var(--text-tertiary)]">· UK {vocab.ipaUk}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextRate = audioRate === 0.75 ? 1.0 : audioRate === 1.0 ? 1.15 : 0.75;
                    setAudioRate(nextRate);
                  }}
                  title="Chuyển tốc độ phát âm (0.75× chậm · 1.0× tự nhiên · 1.15× nhanh)"
                  className="font-mono-meta h-8 px-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  {audioRate === 0.75 ? '0.75×' : audioRate === 1.15 ? '1.15×' : '1.0×'}
                </button>
                <AudioTrigger text={vocab.word} locale={accent} label="Nghe" />
              </div>
            </div>

            {/* Meaning Box */}
            <div className="mt-4 p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)]">
                  {vocab.partOfSpeech}
                </span>
                <div className="flex items-center gap-1.5">
                  {vocab.isNgsl && <Badge tone="accent">NGSL #{vocab.ngslRank}</Badge>}
                  {vocab.isNawl && <Badge tone="outline">NAWL #{vocab.nawlRank}</Badge>}
                  <span className="text-[11px] text-[var(--text-tertiary)]">Sắc thái: {vocab.register}</span>
                </div>
              </div>
              <p className="text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                {vocab.meaningVi}
              </p>
            </div>

            {vocab.contrastiveNoteVi && (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-[6px] bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)] text-[12.5px] leading-relaxed">
                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" strokeWidth={1.75} />
                <span>{vocab.contrastiveNoteVi}</span>
              </div>
            )}
          </section>

          {/* Syllable Stress & Morpheme Anatomy */}
          <section className="pt-5 border-t border-[var(--border-subtle)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                {vocab.morphemes.length > 0 ? 'Trọng âm & Hình vị gốc từ' : 'Nhịp trọng âm (CMUdict)'}
              </h3>
              <StressPatternBar syllables={vocab.syllables} compact />
            </div>

            {vocab.morphemes.length > 0 && <MorphemeAnatomyList morphemes={vocab.morphemes} />}
          </section>

          {/* Natural Collocations */}
          {vocab.collocations.length > 0 && (
            <section className="pt-5 border-t border-[var(--border-subtle)]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)] mb-2.5">
                Cụm từ tự nhiên (Collocations)
              </h3>
              <div className="space-y-2">
                {vocab.collocations.map((col) => (
                  <div
                    key={col.phrase}
                    className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[7px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                  >
                    <div className="min-w-0">
                      <div lang="en" className="text-[13.5px] font-semibold text-[var(--accent-primary)] leading-snug">
                        {col.phrase}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                        {col.meaningVi}
                      </div>
                    </div>
                    <AudioTrigger text={col.phrase} locale={accent} compact />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Word Family */}
          {vocab.wordFamily.length > 1 && (
            <section className="pt-5 border-t border-[var(--border-subtle)]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)] mb-2.5">
                Họ từ liên quan (Word Family)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {vocab.wordFamily.map((member) => (
                  <span
                    key={member}
                    lang="en"
                    className="px-2.5 py-1 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[12.5px] text-[var(--text-secondary)]"
                  >
                    {member}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Contextual Example (Curated or Live Reading Context) */}
          {(vocab.exampleEn || inspectedContext) && (
            <section className="pt-5 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  {vocab.exampleEn ? 'Ngữ cảnh sử dụng' : 'Ngữ cảnh trong bài đang đọc'}
                </h3>
                <AudioTrigger
                  text={vocab.exampleEn || inspectedContext!.sentenceEn}
                  locale={accent}
                  compact
                />
              </div>
              <p lang="en" className="font-editorial text-[16.5px] leading-relaxed text-[var(--text-primary)]">
                {vocab.exampleEn || inspectedContext?.sentenceEn}
              </p>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                {vocab.exampleEn ? vocab.exampleVi : inspectedContext?.sentenceVi}
              </p>
            </section>
          )}
        </div>

        {/* Sticky Footer Primary Action */}
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <Button
            variant={isSaved ? 'secondary' : 'primary'}
            className="w-full"
            onClick={() => saveVocabToSrs(vocab.id, 'en')}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-[var(--semantic-success)]" strokeWidth={1.75} />
                <span>Đã lưu trong hàng đợi SRS</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4" strokeWidth={1.75} />
                <span>Lưu vào Ôn tập SRS</span>
              </>
            )}
          </Button>
        </div>
      </aside>
    </>
  );
}
