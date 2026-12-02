import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Search } from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { useAppStore } from '@core/stores/useAppStore';
import { isCardDue, previewRatingIntervals } from '@core/srs/engine';
import { CHINESE_VOCAB_MAP } from '@langs/chinese/data/vocab';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { EmptyState } from '@ds/patterns/EmptyState';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { Kbd } from '@ds/primitives/Kbd';
import type { SrsRating } from '@core/domain/types';
import { EnglishReviewView } from '@langs/english/views/EnglishReviewView';
import { cn } from '@shared/cn';

const RATINGS: Array<{ rating: SrsRating; label: string; toneClass: string }> = [
  { rating: 1, label: 'Quên', toneClass: 'hover:border-[var(--semantic-danger)] hover:text-[var(--semantic-danger)]' },
  { rating: 2, label: 'Khó', toneClass: 'hover:border-[var(--semantic-warning)] hover:text-[var(--semantic-warning)]' },
  { rating: 3, label: 'Tốt', toneClass: 'hover:border-[var(--semantic-success)] hover:text-[var(--semantic-success)]' },
  { rating: 4, label: 'Dễ', toneClass: 'hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]' },
];

export function ReviewPreviewPage() {
  const activeLang = useAppStore((s) => s.data.activeLang);
  if (activeLang === 'en') {
    return <EnglishReviewView />;
  }
  return <ChineseReviewView />;
}

function ChineseReviewView() {
  const srsCards = useAppStore((s) => s.data.srsByLang.zh);
  const showToneColors = useAppStore((s) => s.data.prefsByLang.zh.showToneColors);
  const gradeSrsCard = useAppStore((s) => s.gradeSrsCard);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  const dueCards = useMemo(() => srsCards.filter((card) => isCardDue(card)), [srsCards]);
  const [queueIds, setQueueIds] = useState<string[]>(() => dueCards.map((c) => c.id));
  const [revealed, setRevealed] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  // Sync newly added due cards without resetting progress in current session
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

  const currentVocab = currentCard ? CHINESE_VOCAB_MAP[currentCard.vocabId] ?? null : null;
  const intervalPreview = useMemo(
    () => (currentCard ? previewRatingIntervals(currentCard) : null),
    [currentCard]
  );

  const handleGrade = useCallback(
    (rating: SrsRating) => {
      if (!currentCard || !revealed) return;
      const result = gradeSrsCard(currentCard.id, rating);
      if (!result) return;

      setRevealed(false);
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
  }, [currentCard, revealed, handleGrade]);

  const totalSession = reviewedInSession + queueIds.length;
  const progressPct = totalSession > 0 ? Math.round((reviewedInSession / totalSession) * 100) : 100;

  return (
    <AppShell breadcrumb="Ôn tập SRS">
      <div className="mx-auto max-w-[600px] px-5 py-8 md:py-12 space-y-6">
        {/* Session Progress Hairline */}
        <header className="space-y-2.5">
          <div className="flex items-center justify-between text-[12.5px]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[var(--text-primary)]">Phiên Ôn tập Chủ động</span>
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
            glyph="静"
            title="Bàn học hôm nay đã hoàn tất."
            description="Toàn bộ thẻ đến hạn trong hàng đợi SRS đã được ôn tập. Bạn có thể đọc thêm một bài ngắn để lưu thêm từ mới vào kho."
            action={
              <Link to="/reader">
                <Button variant="primary">
                  <span>Mở Phòng đọc i+1</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {/* Editorial Flashcard */}
            <article className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              {/* Front Signal */}
              <div className="px-6 py-12 md:py-14 flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-2 mb-5">
                  <Badge tone="outline">{currentVocab.levelCode}</Badge>
                  <Badge tone="neutral">
                    {currentCard.state === 'new'
                      ? 'Thẻ mới'
                      : currentCard.state === 'relearning'
                        ? 'Ôn lại'
                        : 'Định kỳ'}
                  </Badge>
                </div>

                <div
                  lang="zh-Hans"
                  className={cn(
                    'font-hanzi-kai leading-[1.15] select-none transition-all duration-200',
                    revealed ? 'text-[48px]' : 'text-[72px]'
                  )}
                >
                  {Array.from(currentVocab.hanzi).map((ch, idx) => (
                    <span
                      key={`${ch}-${idx}`}
                      className={cn(
                        showToneColors && currentVocab.tones[idx]
                          ? `tone-${currentVocab.tones[idx]}`
                          : 'text-[var(--text-primary)]'
                      )}
                    >
                      {ch}
                    </span>
                  ))}
                </div>

                <div className="mt-5">
                  <AudioTrigger text={currentVocab.hanzi} label="Nghe âm đọc" />
                </div>
              </div>

              {/* Back Answer Reveal */}
              {revealed && (
                <div className="editorial-card-fade px-6 py-6 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
                  <div className="text-center space-y-1">
                    <p className="font-pinyin text-[17px] font-medium text-[var(--text-secondary)]">
                      {currentVocab.pinyin}
                    </p>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)]">
                      Hán-Việt · {currentVocab.sinoVietnamese}
                    </p>
                    <p className="font-editorial text-[24px] font-medium text-[var(--text-primary)] pt-1">
                      {currentVocab.meaningVi}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center space-y-1">
                    <p lang="zh-Hans" className="font-hanzi text-[18px] text-[var(--text-primary)]">
                      {currentVocab.exampleHanzi}
                    </p>
                    <p className="font-pinyin text-[12px] text-[var(--text-tertiary)]">
                      {currentVocab.examplePinyin}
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
                      <span>Mở giải phẫu Bộ thủ & Ô Mễ tự cách →</span>
                    </button>
                  </div>
                </div>
              )}
            </article>

            {/* Primary Action Bar */}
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
    </AppShell>
  );
}
