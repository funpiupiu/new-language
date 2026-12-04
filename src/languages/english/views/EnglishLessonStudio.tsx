import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Info,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { speechService } from '@core/speech/speechService';
import { ENGLISH_CLUSTERS, ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_LECTURE_NOTES } from '@langs/english/data/lessonLectures';
import { ENGLISH_SENTENCE_BUILDERS, type SentenceBuilderItem } from '@langs/english/data/sentenceBuilders';
import { getResolvedVocabById, resolveVocabByIdAsync } from '@langs/english/data/loader';
import type { EnglishVocabEntry } from '@core/domain/types';
import { EnglishWordToken } from '@langs/english/components/EnglishWordToken';
import { TimelineAspectSvg } from '@langs/english/components/TimelineAspectSvg';
import { UnitDrillLab, UnitSentenceBuilderLab, UnitSpeakingLab } from '@langs/english/components/UnitPracticeLab';
import { EnglishMediaCard } from '@langs/english/components/EnglishMediaCard';
import { getMediaForUnit } from '@langs/english/data/mediaResources';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { VoiceRecorder } from '@ds/patterns/VoiceRecorder';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

const STEPS = [
  { id: 0, code: '01', label: 'Hội thoại' },
  { id: 1, code: '02', label: 'Cụm từ & Gốc' },
  { id: 2, code: '03', label: 'Trục thời gian' },
  { id: 3, code: '04', label: 'Thực hành' },
] as const;

export function EnglishLessonStudio() {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefs = useAppStore((s) => s.data.prefsByLang.en);
  const inspectedVocabId = useAppStore((s) => s.inspectedVocabId);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const saveMultipleVocabToSrs = useAppStore((s) => s.saveMultipleVocabToSrs);
  const completedLessons = useAppStore((s) => s.data.completedLessonsByLang.en);
  const quizScores = useAppStore((s) => s.data.quizScoresByLang.en);
  const markLessonCompleted = useAppStore((s) => s.markLessonCompleted);
  const setSpeechFallbackNotice = useAppStore((s) => s.setSpeechFallbackNotice);

  const unitParam = searchParams.get('unit') ?? ENGLISH_LESSONS[0].id;
  const activeLesson = useMemo(() => {
    const found = ENGLISH_LESSONS.find((l) => l.id === unitParam && l.status === 'available');
    return found ?? ENGLISH_LESSONS[0];
  }, [unitParam]);
  const accent = prefs.englishAccent ?? 'en-US';
  const lecture = ENGLISH_LECTURE_NOTES[activeLesson.id];
  const unitMedia = useMemo(() => getMediaForUnit(activeLesson.id), [activeLesson.id]);
  const sentenceBuilders = useMemo(
    () => ENGLISH_SENTENCE_BUILDERS[activeLesson.id] ?? [],
    [activeLesson.id]
  );
  const activeCluster =
    ENGLISH_CLUSTERS.find((c) => (c.unitOrders as readonly number[]).includes(activeLesson.order)) ??
    ENGLISH_CLUSTERS[0];
  const clusterLessons = useMemo(
    () => ENGLISH_LESSONS.filter((l) => (activeCluster.unitOrders as readonly number[]).includes(l.order)),
    [activeCluster]
  );
  const checkpointBestScore = quizScores[activeCluster.examId] ?? null;
  const activeLessonIndex = ENGLISH_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < ENGLISH_LESSONS.length - 1
      ? ENGLISH_LESSONS[activeLessonIndex + 1]
      : null;
  const isClusterMilestone = activeLesson.order % 4 === 0;

  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shadowingIdx, setShadowingIdx] = useState<number | null>(null);
  const [mutedSpeaker, setMutedSpeaker] = useState<string | null>(null);
  const [blindListening, setBlindListening] = useState(false);
  const [listeningCheckAnswer, setListeningCheckAnswer] = useState<number | null>(null);
  const [clozePicked, setClozePicked] = useState<Record<string, string>>({});
  const [errorPicked, setErrorPicked] = useState<Record<string, number>>({});
  const [builderPicked, setBuilderPicked] = useState<Record<string, number[]>>({});
  const [builderChecked, setBuilderChecked] = useState<Record<string, 'correct' | 'wrong' | undefined>>({});
  const [checkedPhrases, setCheckedPhrases] = useState<Record<string, boolean>>({});
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const shadowAbortRef = useRef<AbortController | null>(null);

  const handleBuilderAdd = (itemId: string, shuffledIdx: number) => {
    setBuilderPicked((prev) => {
      const current = prev[itemId] ?? [];
      if (current.includes(shuffledIdx)) return prev;
      return { ...prev, [itemId]: [...current, shuffledIdx] };
    });
    setBuilderChecked((prev) => (prev[itemId] ? { ...prev, [itemId]: undefined } : prev));
  };

  const handleBuilderRemove = (itemId: string, posIdx: number) => {
    setBuilderPicked((prev) => {
      const current = prev[itemId] ?? [];
      return { ...prev, [itemId]: current.filter((_, idx) => idx !== posIdx) };
    });
    setBuilderChecked((prev) => (prev[itemId] ? { ...prev, [itemId]: undefined } : prev));
  };

  const handleBuilderCheck = (item: SentenceBuilderItem) => {
    const picked = builderPicked[item.id] ?? [];
    const built = picked.map((sIdx) => item.shuffledChunks[sIdx]);
    const exactMatch =
      built.length === item.chunks.length && built.every((chunk, idx) => chunk === item.chunks[idx]);
    setBuilderChecked((prev) => ({ ...prev, [item.id]: exactMatch ? 'correct' : 'wrong' }));
  };

  const handleBuilderReveal = (item: SentenceBuilderItem) => {
    const used = new Set<number>();
    const orderedIndices = item.chunks.map((targetChunk) => {
      const idx = item.shuffledChunks.findIndex((c, sIdx) => c === targetChunk && !used.has(sIdx));
      if (idx >= 0) used.add(idx);
      return idx;
    });
    setBuilderPicked((prev) => ({ ...prev, [item.id]: orderedIndices.filter((i) => i >= 0) }));
    setBuilderChecked((prev) => ({ ...prev, [item.id]: 'correct' }));
  };

  const handleBuilderReset = (itemId: string) => {
    setBuilderPicked((prev) => ({ ...prev, [itemId]: [] }));
    setBuilderChecked((prev) => ({ ...prev, [itemId]: undefined }));
  };

  const speakers = useMemo(
    () => Array.from(new Set(activeLesson.dialogue.map((d) => d.speaker))),
    [activeLesson]
  );

  const stopShadowing = () => {
    shadowAbortRef.current?.abort();
    shadowAbortRef.current = null;
    speechService.stop();
    setShadowingIdx(null);
  };

  const goToStep = (nextStep: number) => {
    stopShadowing();
    setStep(nextStep);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    stopShadowing();
    setStep(0);
    setAnswers({});
    setSubmitted(false);
    setMutedSpeaker(null);
    setBlindListening(false);
    setListeningCheckAnswer(null);
    setClozePicked({});
    setErrorPicked({});
    setBuilderPicked({});
    setBuilderChecked({});
    setCheckedPhrases({});
    setShowModelAnswer(false);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [activeLesson.id]);

  useEffect(() => () => stopShadowing(), []);

  const startShadowing = async () => {
    if (shadowingIdx !== null) {
      stopShadowing();
      return;
    }
    const controller = new AbortController();
    shadowAbortRef.current = controller;
    const accent = prefs.englishAccent ?? 'en-US';

    for (let i = 0; i < activeLesson.dialogue.length; i++) {
      if (controller.signal.aborted) break;
      setShadowingIdx(i);
      const res = await speechService.speakAndWait(
        activeLesson.dialogue[i].fullText,
        accent,
        prefs.audioRate,
        controller.signal
      );
      if (controller.signal.aborted) break;
      if (!res.ok && !res.aborted && res.fallbackMessage) {
        setSpeechFallbackNotice(res.fallbackMessage);
        break;
      }
      // 1.5s deliberate pause for the learner to shadow aloud
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 1500);
        controller.signal.addEventListener(
          'abort',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
      });
    }
    if (!controller.signal.aborted) {
      setShadowingIdx(null);
    }
  };

  const [vocabRevision, setVocabRevision] = useState(0);

  useEffect(() => {
    const missing = activeLesson.vocabIds.filter((id) => !getResolvedVocabById(id));
    if (missing.length === 0) return;
    let active = true;
    void Promise.all(missing.map((id) => resolveVocabByIdAsync(id))).then(() => {
      if (active) setVocabRevision((n) => n + 1);
    });
    return () => {
      active = false;
    };
  }, [activeLesson.vocabIds]);

  const lessonVocab = useMemo(
    () =>
      activeLesson.vocabIds
        .map((id) => getResolvedVocabById(id))
        .filter((v): v is EnglishVocabEntry => Boolean(v)),
    [activeLesson, vocabRevision]
  );

  const correctCount = activeLesson.quiz.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePercent =
    activeLesson.quiz.length > 0 ? Math.round((correctCount / activeLesson.quiz.length) * 100) : 0;

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    markLessonCompleted(activeLesson.id, scorePercent);
  };

  return (
    <AppShell
      breadcrumb={`Bài học / ${activeLesson.code}`}
      topbarControls={<StudyToolbarControls showFontScale={false} />}
    >
      <div className="mx-auto max-w-[840px] px-3 py-4 sm:px-6 md:px-10 md:py-9 space-y-5 md:space-y-7">
        {/* 3-Cluster Mastery Switcher */}
        <div
          role="navigation"
          aria-label="Chọn chặng lộ trình Tiếng Anh"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          {ENGLISH_CLUSTERS.map((cluster) => {
            const isActiveCluster = cluster.index === activeCluster.index;
            const unitsInCluster = ENGLISH_LESSONS.filter((l) =>
              (cluster.unitOrders as readonly number[]).includes(l.order)
            );
            const doneCount = unitsInCluster.filter((l) => completedLessons.includes(l.id)).length;
            const targetUnit =
              unitsInCluster.find((l) => !completedLessons.includes(l.id)) ?? unitsInCluster[0];

            return (
              <button
                key={cluster.examId}
                type="button"
                onClick={() => {
                  if (!isActiveCluster && targetUnit) {
                    setSearchParams({ unit: targetUnit.id });
                  }
                }}
                className={cn(
                  'px-3.5 py-2.5 rounded-[8px] border text-left transition-colors cursor-pointer',
                  isActiveCluster
                    ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'font-mono-meta text-[10.5px] font-semibold uppercase tracking-[0.06em]',
                      isActiveCluster ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
                    )}
                  >
                    {cluster.code} · {cluster.rangeLabel.split('·')[0].trim()}
                  </span>
                  <span
                    className={cn(
                      'font-mono-meta text-[10.5px] font-semibold',
                      doneCount === unitsInCluster.length
                        ? 'text-[var(--semantic-success)]'
                        : 'text-[var(--text-tertiary)]'
                    )}
                  >
                    {doneCount}/{unitsInCluster.length} bài
                  </span>
                </div>
                <div className="mt-0.5 text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                  {cluster.themeVi}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Cluster 4-Unit Strip (Horizontal Snap-Scroll on Mobile, 4-Col Grid on Desktop) */}
        <nav
          aria-label="Chọn bài học Tiếng Anh"
          className="flex md:grid md:grid-cols-4 gap-2 md:gap-2.5 overflow-x-auto no-scrollbar snap-x pb-1 -mx-3 px-3 sm:mx-0 sm:px-0"
        >
          {clusterLessons.map((lesson) => {
            const isActive = lesson.id === activeLesson.id;
            const isCompleted = completedLessons.includes(lesson.id);
            const unitBestScore = quizScores[lesson.id];
            const isUpcoming = lesson.status === 'upcoming';

            return (
              <button
                key={lesson.id}
                type="button"
                disabled={isUpcoming}
                onClick={() => setSearchParams({ unit: lesson.id })}
                className={cn(
                  'min-w-[162px] sm:min-w-[176px] md:min-w-0 snap-start shrink-0 p-3 rounded-[8px] border text-left transition-colors',
                  isUpcoming
                    ? 'bg-[var(--bg-canvas)] border-dashed border-[var(--border-subtle)] opacity-60 cursor-not-allowed'
                    : isActive
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] cursor-pointer'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer'
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-mono-meta text-[10.5px] font-semibold text-[var(--accent-primary)]">
                    UNIT {String(lesson.order).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    {unitBestScore !== undefined && (
                      <span className="font-mono-meta text-[10px] font-semibold text-[var(--semantic-success)]">
                        {unitBestScore}%
                      </span>
                    )}
                    {isUpcoming ? (
                      <Lock className="w-3 h-3 text-[var(--text-tertiary)]" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)]" />
                    ) : null}
                  </div>
                </div>
                <div className="mt-1 text-[13px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
                  {lesson.titleVi}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-tertiary)] truncate">
                  {isUpcoming ? 'Lộ trình B1+ – B2' : `${lesson.levelCode} · ~${lesson.estimatedMinutes} phút`}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Cumulative Checkpoint Exam Banner (Dynamically Bound to Active 4-Unit Cluster) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:px-4 sm:py-3.5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/55">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            <Award className="w-4 h-4 mt-0.5 text-[var(--accent-primary)] shrink-0" strokeWidth={1.7} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Bài Thi Tổng Hợp #{activeCluster.index} ({activeCluster.rangeLabel})
                </span>
                {checkpointBestScore !== null && (
                  <Badge tone={checkpointBestScore >= 80 ? 'success' : 'neutral'}>
                    Cao nhất: {checkpointBestScore}%
                  </Badge>
                )}
              </div>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                Ôn tổng hợp 4 phần (Nghe · Đọc · Phản xạ Cụm từ · Nói) cho {activeCluster.code} và nhận Báo cáo Chẩn đoán lỗ hổng.
              </p>
            </div>
          </div>
          <Link to={`/exam?exam=${activeCluster.examId}`} className="shrink-0 w-full sm:w-auto">
            <Button variant="primary" size="sm" className="w-full sm:w-auto justify-center">
              <span>
                {checkpointBestScore !== null
                  ? `Thi lại Tổng hợp #${activeCluster.index}`
                  : `Vào Bài Thi #${activeCluster.index}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Lesson Header */}
        <header className="pb-5 sm:pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge tone="accent">{activeLesson.code}</Badge>
            <Badge tone="outline">~{activeLesson.estimatedMinutes} phút</Badge>
            {completedLessons.includes(activeLesson.id) && (
              <Badge tone="success">Đã hoàn thành</Badge>
            )}
          </div>
          <h1 className="font-editorial text-[24px] sm:text-[28px] md:text-[32px] font-medium text-[var(--text-primary)] leading-tight">
            {activeLesson.titleVi}
          </h1>
          <p lang="en" className="text-[14px] sm:text-[15px] font-medium text-[var(--text-tertiary)] mt-1">
            {activeLesson.titleEn}
          </p>
          <p className="mt-2 text-[13.5px] sm:text-[14px] text-[var(--text-secondary)] leading-relaxed">
            {activeLesson.subtitleVi}
          </p>

          {/* 4-Step Logical Stepper (44px touch targets on mobile) */}
          <div
            role="tablist"
            aria-label="4 bước bài học Tiếng Anh"
            className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {STEPS.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goToStep(item.id)}
                  className={cn(
                    'min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-[7px] border text-left transition-colors cursor-pointer',
                    active
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span
                    className={cn(
                      'font-mono-meta text-[11px] font-semibold shrink-0',
                      active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
                    )}
                  >
                    {item.code}
                  </span>
                  <span className="text-[12.5px] font-medium truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* STEP 1 — Print-Script Editorial Dialogue + Blind Listening + Shadowing & Role-Play */}
        {step === 0 && (
          <section className="editorial-card-fade space-y-4 sm:space-y-5">
            {lecture?.scenarioBriefVi && (
              <div className="p-3.5 sm:p-4 rounded-[9px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/35 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                  <Headphones className="w-3.5 h-3.5 shrink-0" />
                  <span>Bối cảnh & Mục tiêu Nghe</span>
                </div>
                <p className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                  {lecture.scenarioBriefVi.settingVi}
                </p>
                <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                  <strong>Mẹo nghe:</strong> {lecture.scenarioBriefVi.listenGoalVi}
                </p>
              </div>
            )}

            {activeLesson.focusCalloutVi && (
              <div className="flex items-start gap-2.5 p-3.5 sm:p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[13px] sm:text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                <Info className="w-4 h-4 mt-0.5 text-[var(--accent-primary)] shrink-0" strokeWidth={1.6} />
                <span>{activeLesson.focusCalloutVi}</span>
              </div>
            )}

            {/* Shadowing, Blind Listening & Role-Play Control Strip */}
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 p-3 sm:px-4 sm:py-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={shadowingIdx !== null ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={startShadowing}
                    className="flex-1 sm:flex-none justify-center"
                  >
                    {shadowingIdx !== null ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>Dừng ({shadowingIdx + 1}/{activeLesson.dialogue.length})</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Phát Shadowing (+1.5s)</span>
                      </>
                    )}
                  </Button>

                  <Button
                    variant={blindListening ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setBlindListening((v) => !v)}
                    aria-pressed={blindListening}
                    className="flex-1 sm:flex-none justify-center"
                  >
                    {blindListening ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Hiện chữ</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Nghe mù</span>
                      </>
                    )}
                  </Button>
                </div>

                {!blindListening && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[12px] pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)]">
                    <span className="text-[var(--text-tertiary)] inline-flex items-center gap-1 mr-1">
                      <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Đóng vai:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMutedSpeaker(null)}
                      className={cn(
                        'min-h-[32px] px-2.5 py-1 rounded-[5px] border text-[11.5px] cursor-pointer transition-colors',
                        mutedSpeaker === null
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] font-medium'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      )}
                    >
                      Hiện đủ
                    </button>
                    {speakers.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setMutedSpeaker(mutedSpeaker === sp ? null : sp)}
                        className={cn(
                          'min-h-[32px] px-2.5 py-1 rounded-[5px] border text-[11.5px] cursor-pointer transition-colors',
                          mutedSpeaker === sp
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] font-medium'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        )}
                      >
                        Ẩn {sp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <VoiceRecorder compact label="Thu âm Shadowing / Đóng vai giọng bạn" />
            </div>

            {blindListening && (
              <div className="p-3.5 rounded-[8px] border border-dashed border-[var(--accent-border)] bg-[var(--accent-tint)]/30 text-[13px] text-[var(--text-primary)] flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Chế độ Nghe mù đang bật:</strong> Nghe hết hội thoại trước rồi thử trả lời câu hỏi nghe nhanh bên dưới!
                </span>
                <button
                  type="button"
                  onClick={() => setBlindListening(false)}
                  className="text-[12.5px] font-semibold text-[var(--accent-primary)] underline cursor-pointer"
                >
                  Mở toàn bộ lời thoại
                </button>
              </div>
            )}

            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {activeLesson.dialogue.map((line, idx) => {
                const isShadowActive = shadowingIdx === idx;
                const isHiddenRole = mutedSpeaker === line.speaker;
                return (
                  <div
                    key={`${line.speaker}-${idx}`}
                    className={cn(
                      'flex flex-col sm:grid sm:grid-cols-[118px_1fr_auto] gap-2.5 sm:gap-5 px-3.5 py-4 sm:px-5 sm:py-5 items-stretch sm:items-start transition-colors',
                      isShadowActive && 'bg-[var(--accent-tint)]/45 border-l-2 border-l-[var(--accent-primary)]'
                    )}
                  >
                    {/* Mobile Compact Header Row (Speaker + Inline Audio); Desktop Splits into Col 1 & Col 3 */}
                    <div className="flex items-center justify-between gap-2 sm:block sm:pt-1">
                      <div>
                        <div className="font-mono-meta text-[11px] font-semibold tracking-[0.07em] text-[var(--accent-primary)]">
                          {line.speaker}
                        </div>
                        <div className="text-[11px] text-[var(--text-tertiary)]">{line.speakerRole}</div>
                      </div>
                      <div className="sm:hidden shrink-0">
                        <AudioTrigger text={line.fullText} locale={accent} compact />
                      </div>
                    </div>

                    <div className="space-y-2 min-w-0">
                      {blindListening ? (
                        <div className="p-3 rounded-[7px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[13px] text-[var(--text-tertiary)] flex items-center gap-2">
                          <Headphones className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                          <span>Lượt thoại 0{idx + 1} đang ẩn chữ — bấm nút loa để nghe và bắt ý chính.</span>
                        </div>
                      ) : isHiddenRole ? (
                        <div className="p-3 rounded-[7px] border border-dashed border-[var(--accent-border)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-secondary)]">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)] block mb-1">
                            Lượt nói của bạn (Gợi ý Tiếng Việt)
                          </span>
                          {line.translationVi}
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-end gap-y-2 gap-x-1.5">
                            {line.segments.map((seg, sIdx) => (
                              <EnglishWordToken
                                key={`${idx}-${sIdx}-${seg.text}`}
                                segment={seg}
                                showIpa={prefs.showPinyin}
                                highlightCollocations={prefs.showToneColors}
                                fontScale="md"
                                serifProse
                                selected={Boolean(seg.vocabId && inspectedVocabId === seg.vocabId)}
                                onInspect={(vocabId) => inspectVocab(vocabId)}
                              />
                            ))}
                          </div>
                          {prefs.showTranslation && (
                            <p className="text-[13px] sm:text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                              {line.translationVi}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    <div className="hidden sm:block sm:pt-1">
                      <AudioTrigger text={line.fullText} locale={accent} compact />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Listening Comprehension Check */}
            {lecture?.listeningCheck && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                    <Target className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                    <span>Kiểm tra Nghe hiểu nhanh</span>
                  </div>
                  {listeningCheckAnswer !== null && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setListeningCheckAnswer(null)}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Thử lại</span>
                    </Button>
                  )}
                </div>
                <p className="text-[13.5px] text-[var(--text-primary)] leading-snug">
                  {lecture.listeningCheck.questionVi}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {lecture.listeningCheck.options.map((opt, idx) => {
                    const answered = listeningCheckAnswer !== null;
                    const isPicked = listeningCheckAnswer === idx;
                    const isRight = idx === lecture.listeningCheck?.correctIndex;
                    let cls =
                      'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';
                    if (answered && isRight) {
                      cls =
                        'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium';
                    } else if (answered && isPicked && !isRight) {
                      cls =
                        'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)]';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => setListeningCheckAnswer(idx)}
                        className={cn(
                          'min-h-[42px] px-3 py-2 rounded-[7px] border text-left text-[13px] leading-snug transition-colors',
                          !answered && 'cursor-pointer',
                          cls
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {listeningCheckAnswer !== null && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-start gap-2 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                    {listeningCheckAnswer === lecture.listeningCheck.correctIndex ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[var(--semantic-danger)] shrink-0 mt-0.5" />
                    )}
                    <span>{lecture.listeningCheck.explanationVi}</span>
                  </div>
                )}
              </div>
            )}

            {/* Unit Real-World Video & Visual Immersion Card */}
            {unitMedia && <EnglishMediaCard key={unitMedia.id} media={unitMedia} />}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <span className="text-[12.5px] text-[var(--text-tertiary)]">
                Bấm vào các cụm được đánh dấu để mở Giải phẫu Hình vị & Collocations.
              </span>
              <Button variant="primary" onClick={() => goToStep(1)} className="w-full sm:w-auto justify-center">
                <span>Sang Cụm từ & Gốc từ</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 2 — Collocations & Word Anatomy Table */}
        {step === 1 && (
          <section className="editorial-card-fade space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-[var(--text-secondary)]">
                {lessonVocab.length} cụm từ & từ khóa trọng tâm · Chạm vào cụm từ để mở Giải phẫu Hình vị & Collocations.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => saveMultipleVocabToSrs(activeLesson.vocabIds, 'en')}
              >
                <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Lưu cả bài vào SRS</span>
              </Button>
            </div>

            {/* Mobile Stacked Vocab Cards (<md) — Zero Horizontal Table Scroll */}
            <div className="md:hidden space-y-2.5">
              {lessonVocab.map((item) => {
                const isSaved = srsCards.some((c) => c.vocabId === item.id);
                const isSelected = inspectedVocabId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => inspectVocab(item.id)}
                    className={cn(
                      'p-3.5 rounded-[10px] border transition-colors cursor-pointer space-y-2',
                      isSelected
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span lang="en" className="font-editorial text-[19px] font-medium text-[var(--text-primary)]">
                            {item.word}
                          </span>
                          <span className="font-pinyin text-[12px] text-[var(--text-secondary)]">
                            {item.ipaUs}
                          </span>
                        </div>
                        <p className="text-[13px] text-[var(--text-primary)] mt-1 leading-snug">
                          {item.meaningVi}
                        </p>
                      </div>
                      <Badge tone="outline">{item.register}</Badge>
                    </div>
                    <div
                      className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <AudioTrigger text={item.word} locale={accent} compact />
                      <button
                        type="button"
                        onClick={() => saveVocabToSrs(item.id, 'en')}
                        className={cn(
                          'inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[6px] border text-[12px] font-medium cursor-pointer',
                          isSaved
                            ? 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)]/30 text-[var(--semantic-success)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        )}
                      >
                        {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Đã lưu' : 'Lưu SRS'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)]">
                    <th className="py-3 px-4">Từ / Cụm từ</th>
                    <th className="py-3 px-4">Phiên âm IPA</th>
                    <th className="py-3 px-4">Sắc thái</th>
                    <th className="py-3 px-4">Nghĩa Tiếng Việt</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[14px]">
                  {lessonVocab.map((item) => {
                    const isSaved = srsCards.some((c) => c.vocabId === item.id);
                    const isSelected = inspectedVocabId === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => inspectVocab(item.id)}
                        className={cn(
                          'transition-colors cursor-pointer',
                          isSelected ? 'bg-[var(--accent-tint)]' : 'hover:bg-[var(--bg-canvas)]'
                        )}
                      >
                        <td className="py-3.5 px-4">
                          <span lang="en" className="font-editorial text-[18px] font-medium text-[var(--text-primary)]">
                            {item.word}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-pinyin text-[13px] text-[var(--text-secondary)] whitespace-nowrap">
                          {item.ipaUs}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge tone="outline">{item.register}</Badge>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--text-primary)]">{item.meaningVi}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <AudioTrigger text={item.word} locale={accent} compact />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                saveVocabToSrs(item.id, 'en');
                              }}
                              aria-label={isSaved ? 'Đã lưu SRS' : `Lưu ${item.word} vào SRS`}
                              className={cn(
                                'inline-flex h-7 w-7 items-center justify-center rounded-[6px] border transition-colors cursor-pointer',
                                isSaved
                                  ? 'border-transparent bg-[var(--semantic-success-tint)] text-[var(--semantic-success)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--accent-primary)]'
                              )}
                            >
                              {isSaved ? (
                                <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.8} />
                              ) : (
                                <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Collocation Contrast Matrix (Avoid Literal Translation) */}
            {lecture?.collocationMatrix && lecture.collocationMatrix.length > 0 && (
              <article className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                    Ma Trận Collocation Tự Nhiên (Tránh Dịch Từng Chữ)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {lecture.collocationMatrix.map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
                          {row.contextVi}
                        </div>
                        <div lang="en" className="text-[13px] text-[var(--semantic-danger)] line-through">
                          ✗ {row.wrongLiteralEn}
                        </div>
                        <div lang="en" className="text-[14px] font-semibold text-[var(--semantic-success)]">
                          ✓ {row.naturalEn}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div lang="en" className="text-[13px] font-medium text-[var(--text-primary)] leading-snug">
                            {row.exampleEn}
                          </div>
                          <div className="text-[12px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                            {row.exampleVi}
                          </div>
                        </div>
                        <AudioTrigger text={row.exampleEn} locale={accent} compact />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Pronunciation & Connected Speech Coaching */}
            {lecture?.pronunciationCoaching && lecture.pronunciationCoaching.length > 0 && (
              <article className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                    Luyện Phát Âm, Trọng Âm & Nối Âm Bản Xứ
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {lecture.pronunciationCoaching.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div lang="en" className="font-editorial text-[17px] font-medium text-[var(--text-primary)]">
                            {item.phraseEn}
                          </div>
                          <div className="font-mono-meta text-[12px] font-semibold text-[var(--accent-primary)] mt-0.5">
                            {item.linkedReading}
                          </div>
                          <div className="font-pinyin text-[12px] text-[var(--text-tertiary)]">
                            {item.ipa}
                          </div>
                        </div>
                        <AudioTrigger text={item.phraseEn} locale={accent} compact />
                      </div>
                      <div className="text-[12px] font-medium text-[var(--text-primary)]">
                        {item.stressGuide}
                      </div>
                      <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                        {item.tipVi}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
              <Button variant="ghost" onClick={() => goToStep(0)} className="w-full sm:w-auto justify-center">
                ← Quay lại Hội thoại
              </Button>
              <Button variant="primary" onClick={() => goToStep(2)} className="w-full sm:w-auto justify-center">
                <span>Sang Trục thời gian</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 3 — Deep Lecture: Objectives + Core Concept + Structured Chapters + Science Bridge + Timeline SVG + Mistake Clinic + Sentence Frames */}
        {step === 2 && (
          <section className="editorial-card-fade space-y-5">
            {/* Lesson Objectives */}
            {activeLesson.objectives.length > 0 && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)]">
                  <Target className="w-3.5 h-3.5 shrink-0" />
                  <span>Mục tiêu Đầu ra Bài học</span>
                </div>
                <ul className="space-y-1.5 text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  {activeLesson.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0 mt-1" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lecture && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/35 space-y-2">
                <span className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)]">
                  Trọng tâm Bài giảng
                </span>
                <p className="text-[14px] text-[var(--text-primary)] leading-relaxed">
                  {lecture.coreConceptVi}
                </p>
              </div>
            )}

            {/* Structured Deep Lecture Chapters (Mental Model, Stative Verbs, 10 Van Cau Hoi Vi Sao) */}
            {lecture?.lectureChapters && lecture.lectureChapters.length > 0 && (
              <div className="space-y-4">
                {lecture.lectureChapters.map((chapter) => (
                  <article
                    key={chapter.code}
                    className="p-4 sm:p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
                  >
                    <div className="space-y-1">
                      <span className="font-mono-meta text-[11px] font-semibold tracking-[0.06em] text-[var(--accent-primary)]">
                        {chapter.code}
                      </span>
                      <h2 className="text-[16px] sm:text-[17px] font-semibold text-[var(--text-primary)] leading-snug">
                        {chapter.titleVi}
                      </h2>
                    </div>

                    <p className="text-[13.5px] sm:text-[14px] text-[var(--text-secondary)] leading-relaxed">
                      {chapter.summaryVi}
                    </p>

                    <div className="space-y-2.5">
                      {chapter.keyPoints.map((kp, kpIdx) => (
                        <div
                          key={kpIdx}
                          className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-1.5"
                        >
                          <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                            {kp.labelVi}
                          </div>
                          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                            {kp.detailVi}
                          </p>
                          {kp.exampleEn && (
                            <div className="pt-2 mt-1.5 border-t border-[var(--border-subtle)] flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div lang="en" className="text-[13.5px] font-medium text-[var(--text-primary)]">
                                  {kp.exampleEn}
                                </div>
                                {kp.exampleVi && (
                                  <div className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                                    {kp.exampleVi}
                                  </div>
                                )}
                              </div>
                              <AudioTrigger text={kp.exampleEn} locale={accent} compact />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {chapter.signalContrast && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] space-y-2">
                          <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                            {chapter.signalContrast.leftTitle}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {chapter.signalContrast.leftItems.map((sig) => (
                              <Badge key={sig} tone="outline">{sig}</Badge>
                            ))}
                          </div>
                        </div>
                        <div className="p-3.5 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/35 space-y-2">
                          <div className="text-[12px] font-semibold text-[var(--accent-primary)]">
                            {chapter.signalContrast.rightTitle}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {chapter.signalContrast.rightItems.map((sig) => (
                              <Badge key={sig} tone="accent">{sig}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {chapter.scienceSpotlight && (
                      <div className="p-4 sm:p-5 rounded-[9px] border border-[var(--accent-border)] bg-[var(--bg-canvas)] space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                              <span>{chapter.scienceSpotlight.questionVi}</span>
                            </div>
                            <h3 lang="en" className="font-editorial text-[17px] sm:text-[18px] font-medium text-[var(--text-primary)] leading-snug">
                              {chapter.scienceSpotlight.titleEn}
                            </h3>
                          </div>
                          <AudioTrigger
                            text={chapter.scienceSpotlight.passageEn}
                            locale={accent}
                            label="Nghe đoạn khoa học"
                          />
                        </div>

                        <p lang="en" className="font-editorial text-[15px] sm:text-[16px] text-[var(--text-primary)] leading-relaxed">
                          {chapter.scienceSpotlight.passageEn}
                        </p>
                        <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                          {chapter.scienceSpotlight.passageVi}
                        </p>
                        <div className="p-3 rounded-[7px] bg-[var(--accent-tint)]/40 text-[12.5px] text-[var(--text-primary)] leading-relaxed">
                          <strong>Điểm ngữ pháp đắt giá:</strong> {chapter.scienceSpotlight.takeawayVi}
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}

            {activeLesson.grammar.map((pattern, idx) => (
              <article
                key={pattern.id}
                className="p-4 sm:p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
              >
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)] shrink-0">
                    CẤU TRÚC 0{idx + 1}
                  </span>
                  <h2 className="text-[15.5px] sm:text-[16.5px] font-semibold text-[var(--text-primary)] leading-snug">
                    {pattern.titleVi}
                  </h2>
                </div>

                {/* Minimalist Swiss Timeline Aspect Diagram */}
                <TimelineAspectSvg
                  type={pattern.timelineType}
                  captionVi={pattern.timelineCaptionVi}
                />

                {/* Structural Formula Blocks */}
                <div className="p-3 sm:p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {pattern.formulaBlocks.map((block, bIdx) => (
                    <div key={`${block.label}-${bIdx}`} className="flex items-center gap-1.5 sm:gap-2">
                      <span
                        className={cn(
                          'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-[6px] border text-[12.5px] sm:text-[13px] font-medium',
                          block.accent
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] font-semibold'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                        )}
                      >
                        {block.label}
                      </span>
                      {bIdx < pattern.formulaBlocks.length - 1 && (
                        <span className="text-[var(--text-tertiary)] font-mono-meta text-[12px]">+</span>
                      )}
                    </div>
                  ))}
                </div>

                <p className="text-[13.5px] sm:text-[14px] text-[var(--text-secondary)] leading-relaxed">
                  {pattern.explanationVi}
                </p>

                <div className="p-3.5 rounded-[7px] bg-[var(--bg-canvas)] border-l-2 border-[var(--accent-primary)] text-[13px] sm:text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)] block mb-1">
                    Đối chiếu tư duy Tiếng Việt
                  </span>
                  {pattern.contrastiveNoteVi}
                </div>

                <div className="pt-2 space-y-3">
                  {pattern.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="flex items-start justify-between gap-2.5 sm:gap-3 p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-end gap-x-1.5 gap-y-1.5">
                          {ex.segments.map((seg, sIdx) => (
                            <EnglishWordToken
                              key={sIdx}
                              segment={seg}
                              showIpa={prefs.showPinyin}
                              highlightCollocations={prefs.showToneColors}
                              fontScale="sm"
                              serifProse
                              selected={Boolean(seg.vocabId && inspectedVocabId === seg.vocabId)}
                              onInspect={(vocabId) => inspectVocab(vocabId)}
                            />
                          ))}
                        </div>
                        <p className="text-[12.5px] sm:text-[13px] text-[var(--text-secondary)]">{ex.translationVi}</p>
                      </div>
                      <AudioTrigger text={ex.sentenceEn} locale={accent} compact />
                    </div>
                  ))}
                </div>
              </article>
            ))}

            {/* Vietnamese Mistake Clinic (Sai <-> Đúng) */}
            {lecture && lecture.vietnameseMistakes.length > 0 && (
              <article className="p-4 sm:p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5">
                <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  Phòng Khám Lỗi Người Việt (Sai ↔ Đúng)
                </h3>
                <div className="space-y-3">
                  {lecture.vietnameseMistakes.map((m, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-1.5"
                    >
                      <div lang="en" className="text-[13px] sm:text-[13.5px] text-[var(--semantic-danger)] line-through">
                        ✗ {m.wrongEn}
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div lang="en" className="text-[13.5px] sm:text-[14px] font-semibold text-[var(--semantic-success)] min-w-0">
                          ✓ {m.rightEn}
                        </div>
                        <AudioTrigger text={m.rightEn} locale={accent} compact />
                      </div>
                      <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                        {m.whyVi}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Reusable Sentence Frames */}
            {lecture && lecture.sentenceFrames.length > 0 && (
              <article className="p-4 sm:p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5">
                <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  {lecture.sentenceFrames.length} Khung Câu Ứng Dụng Thực Chiến
                </h3>
                <div className="space-y-3">
                  {lecture.sentenceFrames.map((frame, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2"
                    >
                      <div className="text-[11.5px] font-semibold text-[var(--accent-primary)]">
                        {frame.labelVi}
                      </div>
                      <div lang="en" className="font-mono-meta text-[12px] sm:text-[12.5px] text-[var(--text-secondary)] break-words">
                        {frame.patternEn}
                      </div>
                      <div className="flex items-start justify-between gap-2.5 pt-1">
                        <div className="min-w-0">
                          <div lang="en" className="text-[13.5px] sm:text-[14px] font-medium text-[var(--text-primary)]">
                            {frame.exampleEn}
                          </div>
                          <div className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                            {frame.exampleVi}
                          </div>
                        </div>
                        <AudioTrigger text={frame.exampleEn} locale={accent} compact />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Interactive Sentence Builder (Active Production Bridge from Sentence Frames) */}
            {sentenceBuilders.length > 0 && (
              <UnitSentenceBuilderLab
                items={sentenceBuilders}
                accent={accent}
                pickedByItem={builderPicked}
                checkedByItem={builderChecked}
                onAddChunk={handleBuilderAdd}
                onRemoveChunk={handleBuilderRemove}
                onCheckItem={handleBuilderCheck}
                onRevealItem={handleBuilderReveal}
                onResetItem={handleBuilderReset}
              />
            )}

            {/* Related Readings Deep-Links */}
            {lecture && lecture.relatedReadings.length > 0 && (
              <div className="p-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>Bài Đọc Thực Hành Liên Quan</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {lecture.relatedReadings.map((r) => (
                    <Link
                      key={r.id}
                      to={`/reader?text=${r.id}`}
                      className="flex items-center justify-between gap-2 p-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-mono-meta text-[10.5px] font-semibold text-[var(--accent-primary)]">
                          {r.code}
                        </div>
                        <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {r.titleVi}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
              <Button variant="ghost" onClick={() => goToStep(1)} className="w-full sm:w-auto justify-center">
                ← Quay lại Cụm từ
              </Button>
              <Button variant="primary" onClick={() => goToStep(3)} className="w-full sm:w-auto justify-center">
                <span>Vào Phòng Thực hành</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 4 — Multi-Modal Practice Lab (Phần 1 Listening Cloze + Phần 2 Error Spotting + Phần 3 Active Recall Quiz + Phần 4 Guided Speaking) */}
        {step === 3 && (
          <section className="editorial-card-fade space-y-5">
            {/* Step 4 Mastery Progress Strip */}
            {lecture?.practiceLab && (
              <div
                aria-label="Tiến độ phòng thực hành"
                className="p-3.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-2 text-[12px]"
              >
                <span className="font-semibold text-[var(--text-primary)]">
                  Tiến độ Thực hành {activeLesson.code.split('·').pop()?.trim()}
                </span>
                <div className="flex flex-wrap items-center gap-1.5 font-mono-meta text-[11px]">
                  <Badge tone="neutral">
                    Nghe{' '}
                    {
                      lecture.practiceLab.listeningCloze.filter(
                        (item) => clozePicked[item.id] === item.answer
                      ).length
                    }
                    /{lecture.practiceLab.listeningCloze.length}
                  </Badge>
                  <Badge tone="neutral">
                    Soi lỗi{' '}
                    {
                      lecture.practiceLab.errorSpotting.filter(
                        (item) => errorPicked[item.id] === item.errorIndex
                      ).length
                    }
                    /{lecture.practiceLab.errorSpotting.length}
                  </Badge>
                  <Badge tone={submitted && scorePercent >= 80 ? 'success' : 'neutral'}>
                    Trắc nghiệm {submitted ? `${correctCount}/${activeLesson.quiz.length}` : `${Object.keys(answers).length}/${activeLesson.quiz.length}`}
                  </Badge>
                  <Badge tone="neutral">
                    Nói{' '}
                    {
                      lecture.speakingChallenge.targetPhrases.filter((p) => checkedPhrases[p]).length
                    }
                    /{lecture.speakingChallenge.targetPhrases.length}
                  </Badge>
                </div>
              </div>
            )}

            {/* Phần 1 (Listening Cloze) + Phần 2 (Error Spotting) */}
            {lecture && (
              <UnitDrillLab
                lecture={lecture}
                accent={accent}
                clozePicked={clozePicked}
                onPickCloze={(itemId, opt) => setClozePicked((prev) => ({ ...prev, [itemId]: opt }))}
                onResetCloze={() => setClozePicked({})}
                errorPicked={errorPicked}
                onPickError={(itemId, sIdx) => setErrorPicked((prev) => ({ ...prev, [itemId]: sIdx }))}
                onResetError={() => setErrorPicked({})}
              />
            )}

            {/* Phần 3 — Active Recall Multiple-Choice Quiz */}
            <div className="space-y-4">
              {lecture?.practiceLab && (
                <div className="flex items-center gap-2 pt-1">
                  <Target className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                    Phần 3 · Trắc nghiệm Phản xạ Tổng hợp ({activeLesson.quiz.length} câu · Bắt buộc để hoàn thành bài)
                  </h3>
                </div>
              )}

              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = answers[q.id];
                return (
                  <article
                    key={q.id}
                    className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5 sm:space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
                      <div className="min-w-0">
                        <span className="font-mono-meta text-[11px] font-semibold text-[var(--text-tertiary)]">
                          CÂU 0{qIdx + 1}
                        </span>
                        <h3 className="mt-1 text-[14.5px] sm:text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                          {q.promptVi}
                        </h3>
                      </div>
                      {q.stimulusEn && (
                        <div className="px-3 py-1.5 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-left sm:text-center self-start shrink-0">
                          <span lang="en" className="font-editorial text-[19px] sm:text-[20px] text-[var(--text-primary)] block leading-tight">
                            {q.stimulusEn}
                          </span>
                          {q.stimulusIpa && (
                            <span className="font-pinyin text-[11px] text-[var(--text-tertiary)]">
                              {q.stimulusIpa}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isCorrect = oIdx === q.correctIndex;
                        let style =
                          'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';

                        if (!submitted && isPicked) {
                          style = 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-medium';
                        } else if (submitted && isCorrect) {
                          style = 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium';
                        } else if (submitted && isPicked && !isCorrect) {
                          style = 'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)]';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                            className={cn(
                              'min-h-[44px] px-3.5 py-2.5 rounded-[7px] border text-left text-[13.5px] transition-colors',
                              !submitted && 'cursor-pointer',
                              style
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <p className="text-[13px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)] leading-relaxed">
                        <strong className="text-[var(--text-primary)]">Giải thích:</strong> {q.explanationVi}
                      </p>
                    )}
                  </article>
                );
              })}

              {/* Quiz Submit or Immediate Inline Result Banner (Always Visible Right Below Quiz on Mobile) */}
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    'p-4 sm:p-5 rounded-[10px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3.5',
                    scorePercent >= 80
                      ? 'bg-[var(--semantic-success-tint)] border-transparent text-[var(--semantic-success)]'
                      : 'bg-[var(--semantic-warning-tint)] border-transparent text-[var(--semantic-warning)]'
                  )}
                >
                  <div>
                    <div className="text-[15px] font-semibold">
                      Kết quả Trắc nghiệm: {correctCount}/{activeLesson.quiz.length} câu đúng ({scorePercent}%)
                    </div>
                    <p className="text-[13px] mt-0.5 opacity-90">
                      {scorePercent >= 80
                        ? 'Đạt tiêu chuẩn hoàn thành bài học (≥ 80%). Tiến độ Tiếng Anh đã được lưu riêng.'
                        : 'Cần đạt tối thiểu 80% để đánh dấu hoàn thành. Xem giải thích từng câu phía trên và thử lại.'}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                    className="w-full sm:w-auto justify-center shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm lại</span>
                  </Button>
                </div>
              ) : (
                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    disabled={Object.keys(answers).length < activeLesson.quiz.length}
                    onClick={handleSubmitQuiz}
                    className="w-full sm:w-auto justify-center"
                  >
                    Nộp bài kiểm chứng ({Object.keys(answers).length}/{activeLesson.quiz.length})
                  </Button>
                </div>
              )}
            </div>

            {/* Phần 4 — Guided Speaking Lab (Culmination Output) */}
            {lecture && (
              <UnitSpeakingLab
                lecture={lecture}
                accent={accent}
                sectionPrefix={lecture.practiceLab ? 'Phần 4' : undefined}
                checkedPhrases={checkedPhrases}
                onTogglePhrase={(phrase) =>
                  setCheckedPhrases((prev) => ({ ...prev, [phrase]: !prev[phrase] }))
                }
                showModelAnswer={showModelAnswer}
                onToggleModelAnswer={() => setShowModelAnswer((v) => !v)}
              />
            )}

            {/* Roadmap Progression Footer: Next Unit or Cluster Checkpoint Milestone */}
            <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="min-w-0 space-y-0.5">
                <div className="font-mono-meta text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[var(--accent-primary)]">
                  {isClusterMilestone
                    ? `Cột mốc hoàn tất ${activeCluster.code} (${activeCluster.rangeLabel})`
                    : 'Bước tiếp theo trên lộ trình'}
                </div>
                <div className="text-[14.5px] font-semibold text-[var(--text-primary)] leading-snug">
                  {isClusterMilestone
                    ? `Chinh phục Bài Thi Tổng Hợp #${activeCluster.index}`
                    : nextLesson
                      ? `Unit ${String(nextLesson.order).padStart(2, '0')} · ${nextLesson.titleVi}`
                      : 'Hoàn tất trọn vẹn 12 bài học A2–B2'}
                </div>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  {isClusterMilestone
                    ? 'Kiểm chứng tổng hợp 4 kỹ năng Nghe · Đọc · Cụm từ · Nói trước khi bước sang chặng kế tiếp.'
                    : nextLesson
                      ? nextLesson.subtitleVi
                      : 'Thử sức Bài Thi Tổng Hợp #3 hoặc ôn kho SRS để giữ vững phản xạ B2.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                {isClusterMilestone ? (
                  <>
                    <Link to={`/exam?exam=${activeCluster.examId}`} className="w-full sm:w-auto">
                      <Button variant="primary" size="sm" className="w-full sm:w-auto justify-center">
                        <span>Vào Bài Thi #{activeCluster.index}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                    {nextLesson && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSearchParams({ unit: nextLesson.id })}
                        className="w-full sm:w-auto justify-center"
                      >
                        <span>Sang Unit {String(nextLesson.order).padStart(2, '0')}</span>
                      </Button>
                    )}
                  </>
                ) : nextLesson ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setSearchParams({ unit: nextLesson.id })}
                    className="w-full sm:w-auto justify-center"
                  >
                    <span>Học tiếp Unit {String(nextLesson.order).padStart(2, '0')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <Link to="/exam?exam=en-checkpoint-3" className="w-full sm:w-auto">
                    <Button variant="primary" size="sm" className="w-full sm:w-auto justify-center">
                      <span>Vào Bài Thi Cổng B2</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <Button variant="ghost" onClick={() => goToStep(2)} className="w-full sm:w-auto justify-center">
                ← Quay lại Trục thời gian
              </Button>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
