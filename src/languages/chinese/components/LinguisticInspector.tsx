import { useEffect, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Info, X } from 'lucide-react';
import { useAppStore } from '@core/stores/useAppStore';
import { CHINESE_VOCAB_MAP } from '@langs/chinese/data/vocab';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { MizigeBox } from './MizigeBox';
import { cn } from '@shared/cn';

export function LinguisticInspector() {
  const inspectedVocabId = useAppStore((s) => s.inspectedVocabId);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const srsCards = useAppStore((s) => s.data.srsByLang.zh);
  const showToneColors = useAppStore((s) => s.data.prefsByLang.zh.showToneColors);
  const audioRate = useAppStore((s) => s.data.prefsByLang.zh.audioRate);
  const setAudioRate = useAppStore((s) => s.setAudioRate);

  const vocab = inspectedVocabId ? CHINESE_VOCAB_MAP[inspectedVocabId] : null;
  const [selectedCharIdx, setSelectedCharIdx] = useState(0);

  useEffect(() => {
    setSelectedCharIdx(0);
  }, [inspectedVocabId]);

  if (!vocab) return null;

  const isSaved = srsCards.some((card) => card.vocabId === vocab.id);
  const activeChar = vocab.characters[selectedCharIdx] ?? vocab.characters[0];

  return (
    <>
      {/* Mobile subtle scrim */}
      <div
        aria-hidden="true"
        onClick={() => inspectVocab(null)}
        className="fixed inset-0 z-30 bg-black/25 lg:hidden"
      />

      <aside
        aria-label="Bảng giải phẫu ngôn ngữ"
        className={cn(
          'editorial-panel-enter flex flex-col bg-[var(--bg-surface)] border-[var(--border-subtle)]',
          // Mobile: Bottom Sheet leaving top reading area visible
          'fixed inset-x-0 bottom-0 z-40 max-h-[62dvh] rounded-t-[14px] border-t shadow-lg',
          // Desktop: Sticky viewport-bound editorial pane so header & bottom SRS CTA stay visible
          'lg:sticky lg:top-[52px] lg:z-auto lg:max-h-none lg:h-[calc(100dvh-52px)] lg:w-[344px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l lg:shadow-none'
        )}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
              Giải phẫu Ngôn ngữ
            </span>
            <Badge tone="outline">{vocab.levelCode}</Badge>
          </div>
          <button
            type="button"
            onClick={() => inspectVocab(null)}
            aria-label="Đóng bảng giải phẫu"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Primary Word Header */}
          <section>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div lang="zh-Hans" className="font-hanzi text-[36px] leading-[1.15] text-[var(--text-primary)]">
                  {Array.from(vocab.hanzi).map((ch, idx) => (
                    <span
                      key={`${ch}-${idx}`}
                      className={cn(showToneColors && vocab.tones[idx] ? `tone-${vocab.tones[idx]}` : undefined)}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <p className="font-pinyin mt-1 text-[15px] font-medium text-[var(--text-secondary)]">
                  {vocab.pinyin}
                </p>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setAudioRate(audioRate === 1.0 ? 0.75 : 1.0)}
                  title="Chuyển tốc độ phát âm (1.0x / 0.75x chậm)"
                  className="font-mono-meta h-8 px-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  {audioRate === 0.75 ? '0.75×' : '1.0×'}
                </button>
                <AudioTrigger text={vocab.hanzi} label="Nghe" />
              </div>
            </div>

            {/* Sino-Vietnamese Bridge & Meaning */}
            <div className="mt-4 p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)]">
                  Hán-Việt · {vocab.sinoVietnamese}
                </span>
                <span className="text-[11px] text-[var(--text-tertiary)]">{vocab.partOfSpeech}</span>
              </div>
              <p className="text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                {vocab.meaningVi}
              </p>
            </div>

            {vocab.toneSandhiNote && (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-[6px] bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)] text-[12.5px] leading-relaxed">
                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" strokeWidth={1.75} />
                <span>{vocab.toneSandhiNote}</span>
              </div>
            )}
          </section>

          {/* Character Anatomy with 米字格 */}
          {activeChar && (
            <section className="pt-5 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  Chiết tự & Bộ thủ
                </h2>
                {vocab.characters.length > 1 && (
                  <div className="flex items-center gap-1">
                    {vocab.characters.map((ch, idx) => (
                      <button
                        key={`${ch.glyph}-${idx}`}
                        type="button"
                        onClick={() => setSelectedCharIdx(idx)}
                        lang="zh-Hans"
                        className={cn(
                          'font-hanzi h-7 w-7 rounded-[5px] text-[14px] border cursor-pointer transition-colors',
                          selectedCharIdx === idx
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] font-semibold'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        )}
                      >
                        {ch.glyph}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-start gap-4">
                <MizigeBox
                  glyph={activeChar.glyph}
                  size="md"
                  tone={activeChar.tone}
                  showToneColor={showToneColors}
                  strokeCount={activeChar.strokeCount}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-pinyin text-[14px] font-semibold text-[var(--text-primary)]">
                      {activeChar.pinyin}
                    </span>
                    <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--accent-primary)]">
                      {activeChar.sinoVietnamese}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--text-secondary)]">{activeChar.meaningVi}</p>
                  <div className="pt-1 flex items-center gap-1.5 text-[12px] text-[var(--text-tertiary)]">
                    <span>Bộ thủ:</span>
                    <span
                      lang="zh-Hans"
                      className="font-hanzi px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-medium"
                    >
                      {activeChar.radical}
                    </span>
                    <span className="truncate">{activeChar.radicalNameVi}</span>
                  </div>
                </div>
              </div>

              {/* Components Breakdown */}
              <div className="mt-3.5 space-y-1.5">
                {activeChar.components.map((part, i) => (
                  <div
                    key={`${part.glyph}-${i}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[12.5px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span lang="zh-Hans" className="font-hanzi text-[17px] text-[var(--text-primary)] w-5 text-center">
                        {part.glyph}
                      </span>
                      <div className="min-w-0">
                        <span className="font-medium text-[var(--text-primary)]">{part.nameVi}</span>
                        <span className="text-[var(--text-tertiary)]"> — {part.meaningVi}</span>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.05em] text-[var(--text-tertiary)] shrink-0">
                      {part.role === 'semantic' ? 'Ý nghĩa' : part.role === 'phonetic' ? 'Âm đọc' : 'Cấu trúc'}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {activeChar.mnemonicVi}
              </p>
            </section>
          )}

          {/* Contextual Example */}
          <section className="pt-5 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                Ngữ cảnh sử dụng
              </h2>
              <AudioTrigger text={vocab.exampleHanzi} compact />
            </div>
            <p lang="zh-Hans" className="font-hanzi text-[18px] leading-relaxed text-[var(--text-primary)]">
              {vocab.exampleHanzi}
            </p>
            <p className="font-pinyin text-[12.5px] text-[var(--text-tertiary)] mt-0.5">
              {vocab.examplePinyin}
            </p>
            <p className="text-[13.5px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              {vocab.exampleVi}
            </p>
          </section>
        </div>

        {/* Sticky Footer Primary Action */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <Button
            variant={isSaved ? 'secondary' : 'primary'}
            className="w-full"
            onClick={() => saveVocabToSrs(vocab.id, 'zh')}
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
