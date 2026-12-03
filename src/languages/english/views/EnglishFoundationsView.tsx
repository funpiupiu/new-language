import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Headphones, MessageSquare, RotateCcw, Search, Volume2, Waves } from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import {
  ENGLISH_CONNECTED_SPEECH,
  ENGLISH_MINIMAL_PAIRS,
  ENGLISH_ROOT_FAMILIES,
} from '@langs/english/data/foundations';
import { EVERYDAY_SCENARIOS } from '@langs/english/data/everydayScenarios';
import { EverydayRoleplayLab } from '@langs/english/components/EverydayRoleplayLab';
import { loadWordRoots500, type BorrorRootItem } from '@langs/english/data/loader';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { speechService } from '@core/speech/speechService';
import { useAppStore } from '@core/stores/useAppStore';
import { cn } from '@shared/cn';

export function EnglishFoundationsView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [tab, setTab] = useState<'phonetics' | 'connected' | 'roots' | 'roleplay'>(() =>
    tabParam === 'connected' || tabParam === 'roots' || tabParam === 'roleplay'
      ? tabParam
      : 'phonetics'
  );

  useEffect(() => {
    if (tabParam === 'phonetics' || tabParam === 'connected' || tabParam === 'roots' || tabParam === 'roleplay') {
      setTab(tabParam);
    }
  }, [tabParam]);

  const selectTab = (next: 'phonetics' | 'connected' | 'roots' | 'roleplay') => {
    setTab(next);
    if (next === 'phonetics') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: next });
    }
  };
  const [phoneticsMode, setPhoneticsMode] = useState<'study' | 'drill'>('study');
  const [rootOriginFilter, setRootOriginFilter] = useState<'all' | 'Latin' | 'Greek'>('all');
  const [rootSourceMode, setRootSourceMode] = useState<'curated' | 'borror500'>('curated');
  const [borrorRoots, setBorrorRoots] = useState<BorrorRootItem[]>([]);
  const [rootQuery, setRootQuery] = useState('');

  useEffect(() => {
    if (tab === 'roots' && rootSourceMode === 'borror500' && borrorRoots.length === 0) {
      void loadWordRoots500().then((items) => setBorrorRoots(items));
    }
  }, [tab, rootSourceMode, borrorRoots.length]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [targetSide, setTargetSide] = useState<'left' | 'right'>(() => (Math.random() < 0.5 ? 'left' : 'right'));
  const [pickedSide, setPickedSide] = useState<'left' | 'right' | null>(null);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const prefs = useAppStore((s) => s.data.prefsByLang.en);
  const accent = prefs.englishAccent ?? 'en-US';
  const setSpeechFallbackNotice = useAppStore((s) => s.setSpeechFallbackNotice);

  const filteredBorrorRoots = useMemo(() => {
    const q = rootQuery.trim().toLowerCase();
    return borrorRoots.filter((r) => {
      if (rootOriginFilter !== 'all' && r.origin !== rootOriginFilter) return false;
      if (!q) return true;
      return r.root.toLowerCase().includes(q) || r.meaningEn.toLowerCase().includes(q);
    });
  }, [borrorRoots, rootOriginFilter, rootQuery]);

  const activePair = ENGLISH_MINIMAL_PAIRS[drillIdx % ENGLISH_MINIMAL_PAIRS.length];
  const targetWord = activePair[targetSide];

  const filteredRoots = useMemo(() => {
    const q = rootQuery.trim().toLowerCase();
    return ENGLISH_ROOT_FAMILIES.filter((f) => {
      if (rootOriginFilter !== 'all' && f.origin !== rootOriginFilter) return false;
      if (!q) return true;
      return (
        f.root.toLowerCase().includes(q) ||
        f.coreMeaningVi.toLowerCase().includes(q) ||
        f.derivedWords.some((d) => d.word.toLowerCase().includes(q) || d.meaningVi.toLowerCase().includes(q))
      );
    });
  }, [rootOriginFilter, rootQuery]);

  const playDrillWord = async () => {
    const res = await speechService.speakAndWait(
      targetWord.word,
      prefs.englishAccent ?? 'en-US',
      prefs.audioRate
    );
    if (!res.ok && !res.aborted && res.fallbackMessage) {
      setSpeechFallbackNotice(res.fallbackMessage);
    }
  };

  const handlePickSide = (side: 'left' | 'right') => {
    if (pickedSide) return;
    setPickedSide(side);
    setStats((prev) => ({
      correct: prev.correct + (side === targetSide ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNextDrill = () => {
    const nextIdx = (drillIdx + 1) % ENGLISH_MINIMAL_PAIRS.length;
    setDrillIdx(nextIdx);
    setTargetSide(Math.random() < 0.5 ? 'left' : 'right');
    setPickedSide(null);
  };

  return (
    <AppShell
      breadcrumb="Nền tảng Ngữ âm & Gốc từ"
      topbarControls={<StudyToolbarControls audioOnly />}
    >
      <div className="mx-auto max-w-[920px] px-3.5 py-5 sm:px-5 lg:px-10 lg:py-10 space-y-6 lg:space-y-8">
        <header className="pb-6 border-b border-[var(--border-subtle)] flex flex-col gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <Badge tone="accent">Trụ 01 & 02 · Nền tảng Tiếng Anh</Badge>
              <Badge tone="outline">CEFR A2–B2</Badge>
            </div>
            <h1 className="font-editorial text-[26px] sm:text-[30px] font-medium text-[var(--text-primary)] leading-tight">
              Cặp âm Tối thiểu IPA & Gốc từ Latin–Hy Lạp
            </h1>
            <p className="mt-2 text-[14px] text-[var(--text-secondary)] max-w-[640px] leading-relaxed">
              Chỉnh tận gốc những cặp âm người Việt hay phát âm trùng nhau, luyện nghe mù A/B, sau đó mở rộng vốn từ học thuật theo quy luật gốc từ.
            </p>
          </div>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] w-fit max-w-full">
            <button
              type="button"
              onClick={() => selectTab('phonetics')}
              className={cn(
                'px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                tab === 'phonetics'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {ENGLISH_MINIMAL_PAIRS.length} Cặp âm Tối thiểu
            </button>
            <button
              type="button"
              onClick={() => selectTab('connected')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                tab === 'connected'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Waves className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              <span>Connected Speech ({ENGLISH_CONNECTED_SPEECH.length})</span>
            </button>
            <button
              type="button"
              onClick={() => selectTab('roots')}
              className={cn(
                'px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                tab === 'roots'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {ENGLISH_ROOT_FAMILIES.length} Gốc từ Latin–Hy Lạp
            </button>
            <button
              type="button"
              onClick={() => selectTab('roleplay')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                tab === 'roleplay'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              <span>{EVERYDAY_SCENARIOS.length} Tình huống Đời sống</span>
            </button>
          </div>
        </header>

        {/* Tab 1: Minimal Pairs Lab + Ear-Training Mode */}
        {tab === 'phonetics' && (
          <div className="editorial-card-fade space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-0.5 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <button
                  type="button"
                  onClick={() => setPhoneticsMode('study')}
                  className={cn(
                    'px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium transition-colors cursor-pointer',
                    phoneticsMode === 'study'
                      ? 'bg-[var(--accent-tint)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  Học đối chiếu
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneticsMode('drill')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium transition-colors cursor-pointer',
                    phoneticsMode === 'drill'
                      ? 'bg-[var(--accent-tint)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Headphones className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Luyện tai mù (A / B)</span>
                </button>
              </div>

              {phoneticsMode === 'drill' && (
                <div className="flex items-center gap-3 text-[12.5px] text-[var(--text-secondary)]">
                  <span className="font-mono-meta">
                    Chính xác: <strong className="text-[var(--text-primary)]">{stats.correct}/{stats.total}</strong>
                  </span>
                  {stats.total > 0 && (
                    <button
                      type="button"
                      onClick={() => setStats({ correct: 0, total: 0 })}
                      className="inline-flex items-center gap-1 text-[12px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Đặt lại
                    </button>
                  )}
                </div>
              )}
            </div>

            {phoneticsMode === 'study' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {ENGLISH_MINIMAL_PAIRS.map((pair) => (
                  <article
                    key={pair.id}
                    className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pinyin text-[14px] font-semibold text-[var(--accent-primary)]">
                          {pair.contrastLabel}
                        </span>
                        <Badge tone="outline">{pair.category}</Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {[pair.left, pair.right].map((side) => (
                          <div
                            key={side.word}
                            className="p-3 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div lang="en" className="font-editorial text-[22px] font-medium text-[var(--text-primary)] leading-tight">
                                {side.word}
                              </div>
                              <div className="font-pinyin text-[12.5px] font-medium text-[var(--accent-primary)] mt-0.5">
                                {side.ipa}
                              </div>
                              <div className="text-[11.5px] text-[var(--text-tertiary)] mt-0.5 truncate">
                                {side.meaningVi}
                              </div>
                            </div>
                            <AudioTrigger text={side.word} locale={accent} compact />
                          </div>
                        ))}
                      </div>

                      <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                        <strong className="text-[var(--text-primary)]">Khẩu hình:</strong> {pair.articulationTipVi}
                      </p>
                    </div>

                    <div className="p-3 rounded-[7px] bg-[var(--bg-subtle)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed border-l-2 border-[var(--accent-primary)]">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)] block mb-0.5">
                        Bẫy phát âm của người Việt
                      </span>
                      {pair.vietnameseTrapVi}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              /* Minimal Pair Ear-Training Blind Drill */
              <article className="max-w-[620px] mx-auto p-6 md:p-8 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="accent">{activePair.contrastLabel}</Badge>
                    <span className="text-[12px] text-[var(--text-tertiary)]">{activePair.category}</span>
                  </div>
                  <span className="font-mono-meta text-[12px] text-[var(--text-tertiary)]">
                    Cặp {drillIdx + 1}/{ENGLISH_MINIMAL_PAIRS.length}
                  </span>
                </div>

                <div className="text-center py-4 space-y-3">
                  <p className="text-[14px] text-[var(--text-secondary)]">
                    Nhấn phát âm thanh mù, sau đó chọn đúng từ bạn vừa nghe thấy:
                  </p>
                  <Button variant="primary" size="lg" onClick={playDrillWord}>
                    <Volume2 className="w-4 h-4" strokeWidth={1.7} />
                    <span>Phát từ cần phân biệt ({prefs.englishAccent === 'en-GB' ? 'UK' : 'US'} · {prefs.audioRate}×)</span>
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(['left', 'right'] as const).map((side) => {
                    const item = activePair[side];
                    const isPicked = pickedSide === side;
                    const isCorrect = side === targetSide;
                    let cardStyle =
                      'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)] cursor-pointer';
                    if (pickedSide) {
                      if (isCorrect) {
                        cardStyle = 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)]';
                      } else if (isPicked && !isCorrect) {
                        cardStyle = 'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)]';
                      } else {
                        cardStyle = 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] opacity-60';
                      }
                    }

                    return (
                      <button
                        key={side}
                        type="button"
                        disabled={Boolean(pickedSide)}
                        onClick={() => handlePickSide(side)}
                        className={cn(
                          'p-5 rounded-[10px] border text-center transition-colors space-y-1',
                          cardStyle
                        )}
                      >
                        <div lang="en" className="font-editorial text-[28px] font-medium text-[var(--text-primary)] leading-tight">
                          {item.word}
                        </div>
                        <div className="font-pinyin text-[13.5px] font-medium text-[var(--accent-primary)]">
                          {item.ipa}
                        </div>
                        <div className="text-[12px] text-[var(--text-secondary)]">{item.meaningVi}</div>
                      </button>
                    );
                  })}
                </div>

                {pickedSide && (
                  <div className="editorial-card-fade pt-4 border-t border-[var(--border-subtle)] space-y-4">
                    <div className="p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border-l-2 border-[var(--accent-primary)] text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--text-primary)] block mb-0.5">
                        {pickedSide === targetSide
                          ? `Chính xác! Đáp án là "${targetWord.word}" (${targetWord.ipa}).`
                          : `Chưa đúng — đáp án là "${targetWord.word}" (${targetWord.ipa}).`}
                      </strong>
                      {activePair.articulationTipVi}
                    </div>
                    <div className="flex justify-end">
                      <Button variant="primary" onClick={handleNextDrill}>
                        <span>Cặp âm tiếp theo</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            )}
          </div>
        )}

        {/* Tab 2: Connected Speech Lab (Natural Speed Listening) */}
        {tab === 'connected' && (
          <div className="editorial-card-fade space-y-4">
            <div className="p-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <h2 className="font-editorial text-[21px] font-medium text-[var(--text-primary)]">
                Giải mã Tiếng Anh Tốc độ Tự nhiên (Connected Speech)
              </h2>
              <p className="text-[13.5px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                Biết 6 quy luật nối âm, lướt âm Schwa và Flap T giúp bạn nghe hiểu podcast, thuyết trình và hội thoại đời thực mà không bị "choáng" vì tốc độ.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {ENGLISH_CONNECTED_SPEECH.map((rule) => (
                <article
                  key={rule.id}
                  className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                      {rule.code}
                    </span>
                    <Badge tone="outline">{rule.ipaTag}</Badge>
                  </div>

                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--text-primary)] leading-snug">
                      {rule.titleVi}
                    </h3>
                    <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      {rule.summaryVi}
                    </p>
                  </div>

                  <div className="p-3 rounded-[7px] bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)] text-[12.5px] leading-relaxed">
                    <strong>Mẹo cho người Việt:</strong> {rule.vietnameseTipVi}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                    {rule.examples.map((ex) => (
                      <div
                        key={ex.writtenEn}
                        className="flex items-center justify-between gap-2.5 p-2.5 rounded-[7px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                      >
                        <div className="min-w-0">
                          <div lang="en" className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                            {ex.writtenEn}
                          </div>
                          <div className="font-pinyin text-[12px] text-[var(--accent-primary)] mt-0.5">
                            Nghe thực tế: {ex.spokenCue}
                          </div>
                          <div className="text-[12px] text-[var(--text-tertiary)] mt-0.5">
                            {ex.meaningVi}
                          </div>
                        </div>
                        <AudioTrigger text={ex.writtenEn.replace(/ · /g, ', ')} locale={accent} compact />
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: 40 Curated Root Families + 500 Borror Roots */}
        {tab === 'roots' && (
          <div className="editorial-card-fade space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRootSourceMode('curated')}
                className={cn(
                  'px-3 py-1.5 rounded-[7px] border text-[12.5px] font-medium transition-colors cursor-pointer',
                  rootSourceMode === 'curated'
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                )}
              >
                {ENGLISH_ROOT_FAMILIES.length} Gốc biên soạn sâu
              </button>
              <button
                type="button"
                onClick={() => setRootSourceMode('borror500')}
                className={cn(
                  'px-3 py-1.5 rounded-[7px] border text-[12.5px] font-medium transition-colors cursor-pointer',
                  rootSourceMode === 'borror500'
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                )}
              >
                Kho 500 Gốc Borror (Mở rộng)
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 p-3.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={rootQuery}
                  onChange={(e) => setRootQuery(e.target.value)}
                  placeholder="Tìm gốc từ hoặc từ phái sinh (vd: bio, therm, spect, ánh sáng)..."
                  aria-label="Tìm gốc từ Latin Hy Lạp"
                  className="w-full h-9 pl-8 pr-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: `Tất cả (${ENGLISH_ROOT_FAMILIES.length})` },
                    { id: 'Latin', label: 'Latin' },
                    { id: 'Greek', label: 'Hy Lạp (Greek)' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRootOriginFilter(f.id)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-[6px] border text-[12px] font-medium transition-colors cursor-pointer',
                      rootOriginFilter === f.id
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {rootSourceMode === 'borror500' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredBorrorRoots.slice(0, 120).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-meta text-[15px] font-semibold text-[var(--accent-primary)]">
                        {item.root}
                      </span>
                      <Badge tone="outline">{item.origin}</Badge>
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)] leading-snug">
                      {item.meaningEn}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredRoots.map((family) => (
              <article
                key={family.id}
                className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-meta text-[17px] font-semibold text-[var(--accent-primary)]">
                        {family.root}
                      </span>
                      <span className="text-[12px] text-[var(--text-tertiary)]">({family.origin})</span>
                    </div>
                    <Badge tone="neutral">{family.derivedWords.length} từ phái sinh</Badge>
                  </div>

                  <p className="mt-1.5 text-[14.5px] font-semibold text-[var(--text-primary)]">
                    {family.coreMeaningVi}
                  </p>
                  <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    {family.visualLogicVi}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[var(--border-subtle)] space-y-1.5">
                  {family.derivedWords.map((item) => {
                    const interactive = Boolean(item.vocabId);
                    return (
                      <div
                        key={item.word}
                        className={cn(
                          'flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] border transition-colors',
                          interactive
                            ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-tint)]'
                            : 'border-transparent bg-[var(--bg-canvas)]'
                        )}
                      >
                        {interactive ? (
                          <button
                            type="button"
                            onClick={() => inspectVocab(item.vocabId!)}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                              <span lang="en" className="font-semibold text-[13px] text-[var(--text-primary)]">
                                {item.word}
                              </span>
                              <span className="text-[12px] text-[var(--text-secondary)]">
                                {item.meaningVi}
                              </span>
                            </div>
                            <div className="font-mono-meta text-[11px] text-[var(--text-tertiary)] truncate">
                              {item.breakdown}
                            </div>
                          </button>
                        ) : (
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                              <span lang="en" className="font-semibold text-[13px] text-[var(--text-primary)]">
                                {item.word}
                              </span>
                              <span className="text-[12px] text-[var(--text-secondary)]">
                                {item.meaningVi}
                              </span>
                            </div>
                            <div className="font-mono-meta text-[11px] text-[var(--text-tertiary)] truncate">
                              {item.breakdown}
                            </div>
                          </div>
                        )}
                        <AudioTrigger text={item.word} locale={accent} compact />
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
            </div>
            )}
          </div>
        )}

        {/* Tab 4: Everyday-Life Interactive Roleplay Studio */}
        {tab === 'roleplay' && <EverydayRoleplayLab accent={accent} />}
      </div>
    </AppShell>
  );
}
