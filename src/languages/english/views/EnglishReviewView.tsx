import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Headphones,
  Layers,
  PenLine,
  Search,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { isCardDue, previewRatingIntervals } from '@core/srs/engine';
import { ENGLISH_VOCAB_MAP } from '@langs/english/data/vocab';
import { StressPatternBar } from '@langs/english/components/MorphemeBox';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { EmptyState } from '@ds/patterns/EmptyState';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { Kbd } from '@ds/primitives/Kbd';
import type { SrsRating } from '@core/domain/types';
import { cn } from '@shared/cn';

type ReviewMode = 'recognition' | 'cloze' | 'audio';
type DeckFilter = 'all' | 'due' | 'learning' | 'mastered' | 'leech';

const RATINGS: Array<{ rating: SrsRating; label: string; toneClass: string }> = [
  { rating: 1, label: 'Quên', toneClass: 'hover:border-[var(--semantic-danger)] hover:text-[var(--semantic-danger)]' },
  { rating: 2, label: 'Khó', toneClass: 'hover:border-[var(--semantic-warning)] hover:text-[var(--semantic-warning)]' },
  { rating: 3, label: 'Tốt', toneClass: 'hover:border-[var(--semantic-success)] hover:text-[var(--semantic-success)]' },
  { rating: 4, label: 'Dễ', toneClass: 'hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]' },
];

export function EnglishReviewView() {
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const gradeSrsCard = useAppStore((s) => s.gradeSrsCard);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  const [viewTab, setViewTab] = useState<'session' | 'deck'>('session');
  const [reviewMode, setReviewMode] = useState<ReviewMode>('recognition');
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('all');

  const dueCards = useMemo(() => srsCards.filter((card) => isCardDue(card)), [srsCards]);
  const [queueIds, setQueueIds] = useState<string[]>(() => dueCards.map((c) => c.id));
  const [revealed, setRevealed] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [typedMatched, setTypedMatched] = useState<boolean | null>(null);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  useEffect(() => {
    const dueIdSet = new Set(dueCards.map((c) => c.id));
    setQueueIds((prev) => {
      const kept = prev.filter((id) => dueIdSet.has(id));
      const existingSet = new Set(kept);
      const newlyAdded = dueCards.map((c) => c.id).filter((id) => !existingSet.has(id));
      return [...kept, ...newlyAdded];
    });
  }, [dueCards]);

  const currentCard = useMemo(() => {
    const headId = queueIds[0];
    return headId ? srsCards.find((c) => c.id === headId) ?? null : null;
  }, [queueIds, srsCards]);

  const currentVocab = currentCard ? ENGLISH_VOCAB_MAP[currentCard.vocabId] ?? null : null;
  const intervalPreview = useMemo(
    () => (currentCard ? previewRatingIntervals(currentCard) : null),
    [currentCard]
  );

  const resetCardInteraction = () => {
    setRevealed(false);
    setTypedInput('');
    setTypedMatched(null);
  };

  const handleCheckTyped = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentVocab) return;
    const normalized = typedInput.trim().toLowerCase().replace(/\s+/g, ' ');
    const validTargets =
      reviewMode === 'cloze' && currentVocab.cloze
        ? [currentVocab.cloze.answer, ...(currentVocab.cloze.acceptedAnswers ?? [])]
        : [currentVocab.word];
    const matched = validTargets.some((t) => t.trim().toLowerCase() === normalized);
    setTypedMatched(normalized.length > 0 ? matched : null);
    setRevealed(true);
  };

  const handleGrade = useCallback(
    (rating: SrsRating) => {
      if (!currentCard || !revealed) return;
      const result = gradeSrsCard(currentCard.id, rating);
      if (!result) return;

      resetCardInteraction();
      if (result.requeued) {
        setQueueIds((prev) => [...prev.slice(1), currentCard.id]);
      } else {
        setQueueIds((prev) => prev.slice(1));
        setReviewedInSession((n) => n + 1);
      }
    },
    [currentCard, revealed, gradeSrsCard]
  );

  useEffect(() => {
    if (viewTab !== 'session') return;
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!revealed) setRevealed(true);
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleGrade(Number(e.key) as SrsRating);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [viewTab, currentCard, revealed, handleGrade]);

  const filteredDeck = useMemo(() => {
    return srsCards.filter((card) => {
      if (deckFilter === 'due') return isCardDue(card);
      if (deckFilter === 'learning') return card.state === 'new' || card.state === 'learning' || card.state === 'relearning';
      if (deckFilter === 'mastered') return card.state === 'mastered';
      if (deckFilter === 'leech') return card.isLeech;
      return true;
    });
  }, [srsCards, deckFilter]);

  const leechCount = srsCards.filter((c) => c.isLeech).length;
  const totalSession = reviewedInSession + queueIds.length;
  const progressPct = totalSession > 0 ? Math.round((reviewedInSession / totalSession) * 100) : 100;

  return (
    <AppShell
      breadcrumb="Ôn tập SRS"
      topbarControls={<StudyToolbarControls audioOnly />}
    >
      <div className="mx-auto max-w-[720px] px-5 py-8 md:py-10 space-y-6">
        {/* Top View Switcher: Active Session vs Deck / Leech Explorer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
            <button
              type="button"
              onClick={() => setViewTab('session')}
              className={cn(
                'px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer',
                viewTab === 'session'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              Phiên ôn tập ({queueIds.length})
            </button>
            <button
              type="button"
              onClick={() => setViewTab('deck')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer',
                viewTab === 'deck'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Layers className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Kho thẻ SRS ({srsCards.length})</span>
            </button>
          </div>

          {viewTab === 'session' && (
            <div
              role="radiogroup"
              aria-label="Chế độ ôn tập SRS"
              className="inline-flex items-center gap-1 p-0.5 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              {(
                [
                  { id: 'recognition', label: 'Nhận diện', icon: Eye },
                  { id: 'cloze', label: 'Điền cụm Cloze', icon: PenLine },
                  { id: 'audio', label: 'Nghe–Chép', icon: Headphones },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={reviewMode === id}
                  onClick={() => {
                    setReviewMode(id);
                    resetCardInteraction();
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] text-[12px] font-medium transition-colors cursor-pointer',
                    reviewMode === id
                      ? 'bg-[var(--accent-tint)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* VIEW 1: ACTIVE SRS SESSION (3 MODES) */}
        {viewTab === 'session' && (
          <div className="max-w-[600px] mx-auto space-y-6">
            <header className="space-y-2.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">Ôn tập Chủ động Tiếng Anh</span>
                  <Badge tone="outline">SM-2+</Badge>
                </div>
                <span className="font-mono-meta text-[var(--text-tertiary)]">
                  {reviewedInSession} / {totalSession} thẻ
                </span>
              </div>
              <div className="h-[2px] w-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </header>

            {!currentCard || !currentVocab ? (
              <EmptyState
                glyph="Aa"
                title="Phiên ôn tập Tiếng Anh đã hoàn tất."
                description="Toàn bộ thẻ Tiếng Anh đến hạn hôm nay đã được ghi nhận. Bạn có thể chuyển sang tab Kho thẻ SRS để rà soát hoặc đọc thêm bài luận."
                action={
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <Button variant="secondary" onClick={() => setViewTab('deck')}>
                      Mở Kho thẻ SRS
                    </Button>
                    <Link to="/reader">
                      <Button variant="primary">
                        <span>Mở Phòng đọc Editorial</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                      </Button>
                    </Link>
                  </div>
                }
              />
            ) : (
              <div className="space-y-4">
                <article className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                  {/* Front Signal — Adapts to Recognition / Cloze / Audio-First */}
                  <div className="px-6 py-10 md:py-12 flex flex-col items-center justify-center text-center">
                    <div className="flex items-center gap-2 mb-5">
                      <Badge tone="outline">{currentVocab.levelCode}</Badge>
                      <Badge tone="neutral">{currentVocab.partOfSpeech}</Badge>
                      {currentCard.isLeech && (
                        <Badge tone="warning">
                          <AlertTriangle className="w-3 h-3" /> Leech
                        </Badge>
                      )}
                    </div>

                    {reviewMode === 'recognition' && (
                      <>
                        <div
                          lang="en"
                          className={cn(
                            'font-editorial leading-[1.15] text-[var(--text-primary)] transition-all duration-200',
                            revealed ? 'text-[34px]' : 'text-[44px]'
                          )}
                        >
                          {currentVocab.word}
                        </div>
                        <div className="mt-4 flex items-center gap-2.5">
                          <StressPatternBar syllables={currentVocab.syllables} compact />
                          <AudioTrigger text={currentVocab.word} locale="en-US" label="Nghe" />
                        </div>
                      </>
                    )}

                    {reviewMode === 'cloze' && (
                      <div className="w-full max-w-[480px] space-y-4">
                        <p lang="en" className="font-editorial text-[21px] leading-[1.55] text-[var(--text-primary)]">
                          {currentVocab.cloze
                            ? currentVocab.cloze.sentence
                            : `Hoàn thiện cụm từ tương ứng với: "${currentVocab.meaningVi}"`}
                        </p>
                        {currentVocab.cloze?.hintVi && (
                          <p className="text-[13px] text-[var(--text-tertiary)]">
                            Gợi ý nghĩa: <strong className="text-[var(--text-secondary)]">{currentVocab.cloze.hintVi}</strong>
                          </p>
                        )}
                        {!revealed && (
                          <form onSubmit={handleCheckTyped} className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={typedInput}
                              onChange={(e) => setTypedInput(e.target.value)}
                              placeholder="Gõ từ / cụm từ còn thiếu..."
                              aria-label="Nhập cụm từ còn thiếu"
                              className="flex-1 h-10 px-3.5 rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[14.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                            />
                            <Button type="submit" variant="primary" size="md">
                              Kiểm tra
                            </Button>
                          </form>
                        )}
                      </div>
                    )}

                    {reviewMode === 'audio' && (
                      <div className="w-full max-w-[440px] space-y-4">
                        <p className="text-[13.5px] text-[var(--text-secondary)]">
                          Nghe âm thanh mù, đối chiếu nhịp trọng âm và gõ lại mặt chữ:
                        </p>
                        <div className="flex items-center justify-center gap-3">
                          <AudioTrigger text={currentVocab.word} locale="en-US" label="Phát âm thanh" />
                          <StressPatternBar syllables={currentVocab.syllables} compact />
                        </div>
                        {!revealed && (
                          <form onSubmit={handleCheckTyped} className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={typedInput}
                              onChange={(e) => setTypedInput(e.target.value)}
                              placeholder="Gõ lại từ bạn vừa nghe..."
                              aria-label="Gõ lại từ vừa nghe"
                              className="flex-1 h-10 px-3.5 rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[14.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                            />
                            <Button type="submit" variant="primary" size="md">
                              Đối chiếu
                            </Button>
                          </form>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Back Answer Reveal */}
                  {revealed && (
                    <div className="editorial-card-fade px-6 py-6 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
                      {typedMatched !== null && (
                        <div
                          className={cn(
                            'px-3.5 py-2 rounded-[7px] text-[13px] font-medium flex items-center justify-center gap-2',
                            typedMatched
                              ? 'bg-[var(--semantic-success-tint)] text-[var(--semantic-success)]'
                              : 'bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)]'
                          )}
                        >
                          {typedMatched ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Chính xác! Bạn đã gõ đúng "{typedInput.trim()}".</span>
                            </>
                          ) : (
                            <span>
                              Bạn gõ "{typedInput.trim()}" — đáp án chuẩn là "{currentVocab.cloze && reviewMode === 'cloze' ? currentVocab.cloze.answer : currentVocab.word}".
                            </span>
                          )}
                        </div>
                      )}

                      <div className="text-center space-y-1">
                        {reviewMode !== 'recognition' && (
                          <div lang="en" className="font-editorial text-[28px] font-medium text-[var(--text-primary)]">
                            {currentVocab.word}
                          </div>
                        )}
                        <p className="font-pinyin text-[14.5px] font-medium text-[var(--text-secondary)]">
                          US {currentVocab.ipaUs}
                          {currentVocab.ipaUk && currentVocab.ipaUk !== currentVocab.ipaUs
                            ? ` · UK ${currentVocab.ipaUk}`
                            : ''}
                        </p>
                        <p className="font-editorial text-[22px] font-medium text-[var(--text-primary)] pt-1">
                          {currentVocab.meaningVi}
                        </p>
                      </div>

                      {currentVocab.collocations[0] && (
                        <div className="p-3 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/60 text-center">
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)] block">
                            Collocation tiêu biểu
                          </span>
                          <span lang="en" className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                            {currentVocab.collocations[0].phrase}
                          </span>
                          <span className="text-[13px] text-[var(--text-secondary)]">
                            {' '}— {currentVocab.collocations[0].meaningVi}
                          </span>
                        </div>
                      )}

                      <div className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center space-y-1">
                        <p lang="en" className="font-editorial text-[16.5px] text-[var(--text-primary)]">
                          {currentVocab.exampleEn}
                        </p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{currentVocab.exampleVi}</p>
                      </div>

                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => inspectVocab(currentVocab.id)}
                          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
                          <span>Mở giải phẫu Hình vị & Họ từ →</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>

                {!revealed ? (
                  <Button variant="primary" size="lg" className="w-full h-11" onClick={() => setRevealed(true)}>
                    <Eye className="w-4 h-4" strokeWidth={1.7} />
                    <span>Mở đáp án</span>
                    <Kbd className="ml-1.5 bg-white/15 border-white/25 text-white">Space</Kbd>
                  </Button>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {RATINGS.map(({ rating, label, toneClass }) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => handleGrade(rating)}
                        className={cn(
                          'tactile-press flex flex-col items-center justify-center py-3 px-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors cursor-pointer',
                          toneClass
                        )}
                      >
                        <span className="text-[13.5px] font-semibold">{label}</span>
                        <span className="font-mono-meta text-[11px] text-[var(--text-tertiary)] mt-0.5">
                          {intervalPreview?.[rating]}
                        </span>
                        <span className="hidden sm:inline-block mt-1.5">
                          <Kbd>{rating}</Kbd>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: DECK & LEECH EXPLORER */}
        {viewTab === 'deck' && (
          <section className="editorial-card-fade space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `Tất cả (${srsCards.length})` },
                  { id: 'due', label: `Đến hạn (${dueCards.length})` },
                  { id: 'learning', label: 'Mới / Đang học' },
                  { id: 'mastered', label: 'Đã thuộc' },
                  { id: 'leech', label: `Hay quên · Leech (${leechCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDeckFilter(f.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-[6px] border text-[12px] font-medium transition-colors cursor-pointer',
                    deckFilter === f.id
                      ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredDeck.length === 0 ? (
              <EmptyState
                glyph="∅"
                title="Không có thẻ nào trong bộ lọc này."
                description="Thử chuyển sang bộ lọc khác hoặc lưu thêm từ vựng từ Bài học và Phòng đọc Editorial."
              />
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {filteredDeck.map((card) => {
                  const vocab = ENGLISH_VOCAB_MAP[card.vocabId];
                  if (!vocab) return null;
                  const due = isCardDue(card);
                  return (
                    <div
                      key={card.id}
                      onClick={() => inspectVocab(vocab.id)}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span lang="en" className="font-editorial text-[18px] font-medium text-[var(--text-primary)]">
                            {vocab.word}
                          </span>
                          <span className="font-pinyin text-[12px] text-[var(--text-tertiary)]">
                            {vocab.ipaUs}
                          </span>
                          {card.isLeech && <Badge tone="warning">Leech</Badge>}
                          {card.state === 'mastered' && <Badge tone="success">Thuộc</Badge>}
                          {due && card.state !== 'mastered' && <Badge tone="accent">Đến hạn</Badge>}
                        </div>
                        <p className="text-[13px] text-[var(--text-secondary)] truncate mt-0.5">
                          {vocab.meaningVi}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline font-mono-meta text-[11px] text-[var(--text-tertiary)]">
                          {card.dueDate}
                        </span>
                        <AudioTrigger text={vocab.word} locale="en-US" compact />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
