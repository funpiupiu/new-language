import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  Eye,
  Headphones,
  Layers,
  Loader2,
  PenLine,
  Search,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { isCardDue, previewRatingIntervals } from '@core/srs/engine';
import {
  CEFR_SHARD_LEVELS,
  getResolvedVocabById,
  loadLexiconMeta,
  loadLexiconShard,
  loadPhrasalVerbs,
  resolveVocabByIdAsync,
  type CefrShardLevel,
  type LexiconMeta,
  type PhrasalVerbDataset,
} from '@langs/english/data/loader';
import { StressPatternBar } from '@langs/english/components/MorphemeBox';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { EmptyState } from '@ds/patterns/EmptyState';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { Kbd } from '@ds/primitives/Kbd';
import type { EnglishVocabEntry, SrsRating } from '@core/domain/types';
import { cn } from '@shared/cn';

type ReviewMode = 'recognition' | 'cloze' | 'audio';
type DeckFilter = 'all' | 'due' | 'learning' | 'mastered' | 'leech';
type LexiconFilter = 'all' | 'ngsl_spoken' | 'ngsl' | 'nawl' | 'curated';

const RATINGS: Array<{ rating: SrsRating; label: string; toneClass: string }> = [
  { rating: 1, label: 'Quên', toneClass: 'hover:border-[var(--semantic-danger)] hover:text-[var(--semantic-danger)]' },
  { rating: 2, label: 'Khó', toneClass: 'hover:border-[var(--semantic-warning)] hover:text-[var(--semantic-warning)]' },
  { rating: 3, label: 'Tốt', toneClass: 'hover:border-[var(--semantic-success)] hover:text-[var(--semantic-success)]' },
  { rating: 4, label: 'Dễ', toneClass: 'hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]' },
];

export function EnglishReviewView() {
  const accent = useAppStore((s) => s.data.prefsByLang.en.englishAccent ?? 'en-US');
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const gradeSrsCard = useAppStore((s) => s.gradeSrsCard);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  const [viewTab, setViewTab] = useState<'session' | 'deck' | 'lexicon'>('session');
  const [reviewMode, setReviewMode] = useState<ReviewMode>('recognition');
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('all');

  // Lazy CEFR Lexicon & Phrasal Verbs Explorer state
  const [lexiconMeta, setLexiconMeta] = useState<LexiconMeta | null>(null);
  const [activeCefr, setActiveCefr] = useState<CefrShardLevel | 'PHRASAL'>('A2');
  const [lexiconFilter, setLexiconFilter] = useState<LexiconFilter>('all');
  const [activeParticle, setActiveParticle] = useState<string>('all');
  const [lexiconQuery, setLexiconQuery] = useState('');
  const [lexiconItems, setLexiconItems] = useState<EnglishVocabEntry[]>([]);
  const [phrasalDataset, setPhrasalDataset] = useState<PhrasalVerbDataset | null>(null);
  const [lexiconLoading, setLexiconLoading] = useState(false);
  const [lexiconError, setLexiconError] = useState<string | null>(null);
  const [lexiconLimit, setLexiconLimit] = useState(40);
  const [lexiconRevision, setLexiconRevision] = useState(0);

  const dueCards = useMemo(() => srsCards.filter((card) => isCardDue(card)), [srsCards]);
  const [queueIds, setQueueIds] = useState<string[]>(() => dueCards.map((c) => c.id));
  const [revealed, setRevealed] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [typedMatched, setTypedMatched] = useState<boolean | null>(null);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  // Hydrate any saved `en_lex_*` SRS cards whose shards aren't loaded yet
  useEffect(() => {
    const unresolved = srsCards.filter((c) => !getResolvedVocabById(c.vocabId));
    if (unresolved.length === 0) return;
    let active = true;
    void Promise.all(unresolved.map((c) => resolveVocabByIdAsync(c.vocabId))).then(() => {
      if (active) setLexiconRevision((n) => n + 1);
    });
    return () => {
      active = false;
    };
  }, [srsCards]);

  // Load CEFR metadata and active shard (or Phrasal Verbs) on demand
  useEffect(() => {
    if (viewTab !== 'lexicon') return;
    let active = true;
    void loadLexiconMeta().then((meta) => {
      if (active && meta) setLexiconMeta(meta);
    });
    setLexiconLoading(true);
    setLexiconError(null);

    if (activeCefr === 'PHRASAL') {
      void loadPhrasalVerbs()
        .then((dataset) => {
          if (!active) return;
          if (!dataset) {
            setLexiconError('Không thể tải kho Phrasal Verbs.');
            return;
          }
          setPhrasalDataset(dataset);
          setLexiconItems(dataset.items);
          setLexiconLimit(40);
          setLexiconRevision((n) => n + 1);
        })
        .catch(() => {
          if (active) setLexiconError('Không thể tải kho Phrasal Verbs.');
        })
        .finally(() => {
          if (active) setLexiconLoading(false);
        });
    } else {
      void loadLexiconShard(activeCefr)
        .then((entries) => {
          if (!active) return;
          setLexiconItems(entries);
          setLexiconLimit(40);
          setLexiconRevision((n) => n + 1);
        })
        .catch(() => {
          if (active) setLexiconError('Không thể tải kho từ điển CEFR cho cấp độ này.');
        })
        .finally(() => {
          if (active) setLexiconLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [viewTab, activeCefr]);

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

  const currentVocab = useMemo(
    () => (currentCard ? getResolvedVocabById(currentCard.vocabId) : null),
    [currentCard, lexiconRevision]
  );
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

  const savedVocabIds = useMemo(() => new Set(srsCards.map((c) => c.vocabId)), [srsCards]);

  const filteredLexicon = useMemo(() => {
    const q = lexiconQuery.trim().toLowerCase();
    return lexiconItems.filter((item) => {
      if (activeCefr === 'PHRASAL') {
        const pItem = item as EnglishVocabEntry & { particle?: string };
        if (activeParticle !== 'all' && pItem.particle !== activeParticle) return false;
      } else {
        if (lexiconFilter === 'ngsl_spoken' && !item.isNgslSpoken) return false;
        if (lexiconFilter === 'ngsl' && !item.isNgsl) return false;
        if (lexiconFilter === 'nawl' && !item.isNawl) return false;
        if (lexiconFilter === 'curated' && item.source !== 'curated') return false;
      }
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaningVi.toLowerCase().includes(q) ||
        item.partOfSpeech.toLowerCase().includes(q) ||
        item.exampleEn.toLowerCase().includes(q)
      );
    });
  }, [lexiconItems, activeCefr, activeParticle, lexiconFilter, lexiconQuery]);

  const leechCount = srsCards.filter((c) => c.isLeech).length;
  const totalSession = reviewedInSession + queueIds.length;
  const progressPct = totalSession > 0 ? Math.round((reviewedInSession / totalSession) * 100) : 100;

  return (
    <AppShell
      breadcrumb="Ôn tập SRS"
      topbarControls={<StudyToolbarControls audioOnly />}
    >
      <div className="mx-auto max-w-[720px] px-3.5 py-5 sm:px-5 md:py-10 space-y-5 md:space-y-6">
        {/* Top View Switcher: Active Session vs Deck / Leech Explorer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] max-w-full">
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
            <button
              type="button"
              onClick={() => setViewTab('lexicon')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer',
                viewTab === 'lexicon'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Từ điển CEFR{lexiconMeta ? ` (${lexiconMeta.totalWords.toLocaleString('vi-VN')})` : ''}</span>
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
                  const vocab = getResolvedVocabById(card.vocabId);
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

        {/* VIEW 3: CEFR A2–C1 LEXICON EXPLORER (LAZY-LOADED SHARDS) */}
        {viewTab === 'lexicon' && (
          <section className="editorial-card-fade space-y-4">
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-[20px] font-medium text-[var(--text-primary)]">
                    Kho Từ vựng Chuẩn CEFR A2 → C1
                  </h2>
                  <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                    Tổng hợp CEFR-J v1.5 · Octanove C1 · NGSL · NAWL · IPA Mỹ/Anh · Trọng âm CMUdict (nạp lười theo cấp độ).
                  </p>
                </div>
                <Badge tone="outline">
                  {filteredLexicon.length.toLocaleString('vi-VN')} từ khớp
                </Badge>
              </div>

              {/* CEFR Level Tabs + Phrasal Verbs */}
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1">
                {CEFR_SHARD_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setActiveCefr(lvl)}
                    className={cn(
                      'px-3 py-1.5 rounded-[6px] border text-[12.5px] font-semibold transition-colors cursor-pointer',
                      activeCefr === lvl
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    )}
                  >
                    {lvl}
                    {lexiconMeta?.levels[lvl] ? ` (${lexiconMeta.levels[lvl].toLocaleString('vi-VN')})` : ''}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setActiveCefr('PHRASAL')}
                  className={cn(
                    'px-3 py-1.5 rounded-[6px] border text-[12.5px] font-semibold transition-colors cursor-pointer',
                    activeCefr === 'PHRASAL'
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  Phrasal Verbs{phrasalDataset ? ` (${phrasalDataset.total.toLocaleString('vi-VN')})` : ' (1.658)'}
                </button>
              </div>

              {/* Search + Priority Filters or Particle Logic Filters */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={lexiconQuery}
                    onChange={(e) => {
                      setLexiconQuery(e.target.value);
                      setLexiconLimit(40);
                    }}
                    placeholder={
                      activeCefr === 'PHRASAL'
                        ? 'Tìm Phrasal Verb (vd: figure out, put off, carry on)...'
                        : `Tìm từ trong cấp độ ${activeCefr} (vd: analyze, consensus, gravity)...`
                    }
                    aria-label="Tìm từ trong từ điển CEFR"
                    className="w-full h-9 pl-8 pr-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>

                {activeCefr !== 'PHRASAL' && (
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'all', label: 'Tất cả' },
                        { id: 'ngsl_spoken', label: 'Lõi Nói NGSL-S' },
                        { id: 'ngsl', label: 'NGSL Lõi' },
                        { id: 'nawl', label: 'NAWL Học thuật' },
                        { id: 'curated', label: 'Biên soạn sâu' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setLexiconFilter(f.id);
                          setLexiconLimit(40);
                        }}
                        className={cn(
                          'px-2.5 py-1.5 rounded-[6px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                          lexiconFilter === f.id
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        )}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Spatial Particle Logic Pills (Phrasal Verbs Mode) */}
              {activeCefr === 'PHRASAL' && phrasalDataset && (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveParticle('all');
                        setLexiconLimit(40);
                      }}
                      className={cn(
                        'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                        activeParticle === 'all'
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      )}
                    >
                      Tất cả ({phrasalDataset.total})
                    </button>
                    {phrasalDataset.particles.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActiveParticle(p.id);
                          setLexiconLimit(40);
                        }}
                        className={cn(
                          'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                          activeParticle === p.id
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        )}
                      >
                        +{p.id} ({p.count})
                      </button>
                    ))}
                  </div>
                  {activeParticle !== 'all' && (
                    <div className="px-3 py-2 rounded-[6px] bg-[var(--accent-tint)] text-[12px] text-[var(--accent-primary)]">
                      <strong>Logic tiểu từ "{activeParticle}":</strong>{' '}
                      {phrasalDataset.particles.find((p) => p.id === activeParticle)?.logicVi}
                    </div>
                  )}
                </div>
              )}
            </div>

            {lexiconLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-[13px] text-[var(--text-secondary)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
                <span>Đang nạp kho từ vựng {activeCefr}...</span>
              </div>
            ) : lexiconError ? (
              <EmptyState
                glyph="!"
                title={lexiconError}
                description="Kiểm tra lại tệp public/data/en/lexicon-*.json hoặc chạy npm run lexicon:build."
              />
            ) : filteredLexicon.length === 0 ? (
              <EmptyState
                glyph="∅"
                title="Không tìm thấy từ phù hợp."
                description="Thử xóa từ khóa tìm kiếm hoặc chuyển sang cấp độ CEFR khác."
              />
            ) : (
              <>
                <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {filteredLexicon.slice(0, lexiconLimit).map((item) => {
                    const isSaved = savedVocabIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => inspectVocab(item.id)}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span lang="en" className="font-editorial text-[17.5px] font-medium text-[var(--text-primary)]">
                              {item.word}
                            </span>
                            <span className="font-pinyin text-[12px] text-[var(--text-secondary)]">
                              {item.ipaUs}
                            </span>
                            {item.ipaUk && item.ipaUk !== item.ipaUs && (
                              <span className="hidden sm:inline font-pinyin text-[11.5px] text-[var(--text-tertiary)]">
                                · UK {item.ipaUk}
                              </span>
                            )}
                            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">
                              {item.partOfSpeech}
                            </span>
                            {item.isNgslSpoken && <Badge tone="accent">NGSL-S</Badge>}
                            {!item.isNgslSpoken && item.isNgsl && <Badge tone="accent">NGSL</Badge>}
                            {item.isNawl && <Badge tone="outline">NAWL</Badge>}
                            {item.isBsl && <Badge tone="neutral">BSL</Badge>}
                            {item.isTsl && <Badge tone="neutral">TSL</Badge>}
                            {item.source === 'curated' && <Badge tone="success">Sâu</Badge>}
                          </div>
                          {item.meaningVi && (
                            <p className="text-[12.5px] text-[var(--text-secondary)] truncate mt-0.5">
                              {item.meaningVi}
                            </p>
                          )}
                        </div>

                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="hidden md:block mr-1">
                            <StressPatternBar syllables={item.syllables} compact />
                          </div>
                          <AudioTrigger text={item.word} locale={accent} compact />
                          <button
                            type="button"
                            onClick={() => saveVocabToSrs(item.id, 'en')}
                            aria-label={isSaved ? `Đã lưu ${item.word} vào SRS` : `Lưu ${item.word} vào SRS`}
                            className={cn(
                              'inline-flex items-center gap-1 h-7 px-2 rounded-[6px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                              isSaved
                                ? 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)]/30 text-[var(--semantic-success)]'
                                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                            )}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.7} />
                                <span className="hidden sm:inline">Đã lưu</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.7} />
                                <span className="hidden sm:inline">SRS</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredLexicon.length > lexiconLimit && (
                  <div className="flex justify-center pt-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setLexiconLimit((n) => n + 40)}
                    >
                      Xem thêm 40 từ ({filteredLexicon.length - lexiconLimit} còn lại)
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
