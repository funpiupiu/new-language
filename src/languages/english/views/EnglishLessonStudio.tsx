import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  EyeOff,
  Info,
  Lock,
  Mic,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { speechService } from '@core/speech/speechService';
import { ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_LECTURE_NOTES } from '@langs/english/data/lessonLectures';
import { getResolvedVocabById, resolveVocabByIdAsync } from '@langs/english/data/loader';
import type { EnglishVocabEntry } from '@core/domain/types';
import { EnglishWordToken } from '@langs/english/components/EnglishWordToken';
import { TimelineAspectSvg } from '@langs/english/components/TimelineAspectSvg';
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
  const checkpointBestScore = useAppStore((s) => s.data.quizScoresByLang.en['en-checkpoint-1'] ?? null);
  const markLessonCompleted = useAppStore((s) => s.markLessonCompleted);
  const setSpeechFallbackNotice = useAppStore((s) => s.setSpeechFallbackNotice);

  const unitParam = searchParams.get('unit') ?? ENGLISH_LESSONS[0].id;
  const activeLesson = useMemo(() => {
    const found = ENGLISH_LESSONS.find((l) => l.id === unitParam && l.status === 'available');
    return found ?? ENGLISH_LESSONS[0];
  }, [unitParam]);
  const accent = prefs.englishAccent ?? 'en-US';
  const lecture = ENGLISH_LECTURE_NOTES[activeLesson.id];
  const clusterIndex = Math.ceil(activeLesson.order / 4);
  const clusterRange =
    clusterIndex === 1 ? 'Unit 01–04' : clusterIndex === 2 ? 'Unit 05–08 · Cổng B1' : 'Unit 09–12 · Cổng B2';

  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shadowingIdx, setShadowingIdx] = useState<number | null>(null);
  const [mutedSpeaker, setMutedSpeaker] = useState<string | null>(null);
  const shadowAbortRef = useRef<AbortController | null>(null);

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

  useEffect(() => {
    stopShadowing();
    setStep(0);
    setAnswers({});
    setSubmitted(false);
    setMutedSpeaker(null);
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
      <div className="mx-auto max-w-[840px] px-3.5 py-5 sm:px-6 md:px-10 md:py-9 space-y-6 md:space-y-7">
        {/* Curriculum Unit Strip (Horizontal Snap-Scroll on Mobile, 4-Col Grid on Desktop) */}
        <nav
          aria-label="Chọn bài học Tiếng Anh"
          className="flex md:grid md:grid-cols-4 gap-2 md:gap-2.5 overflow-x-auto no-scrollbar snap-x pb-1"
        >
          {ENGLISH_LESSONS.map((lesson) => {
            const isActive = lesson.id === activeLesson.id;
            const isCompleted = completedLessons.includes(lesson.id);
            const isUpcoming = lesson.status === 'upcoming';

            return (
              <button
                key={lesson.id}
                type="button"
                disabled={isUpcoming}
                onClick={() => setSearchParams({ unit: lesson.id })}
                className={cn(
                  'min-w-[176px] md:min-w-0 snap-start shrink-0 p-3 rounded-[8px] border text-left transition-colors',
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
                  {isUpcoming ? (
                    <Lock className="w-3 h-3 text-[var(--text-tertiary)]" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)]" />
                  ) : null}
                </div>
                <div className="mt-1 text-[13px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
                  {lesson.titleVi}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-tertiary)] truncate">
                  {isUpcoming ? 'Lộ trình B1+ – B2' : `~${lesson.estimatedMinutes} phút`}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Cumulative Checkpoint Exam Banner (After 4-Unit Cluster) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/55">
          <div className="flex items-start gap-3">
            <Award className="w-4 h-4 mt-0.5 text-[var(--accent-primary)] shrink-0" strokeWidth={1.7} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Bài Thi Tổng Hợp #{clusterIndex} ({clusterRange})
                </span>
                {checkpointBestScore !== null && (
                  <Badge tone={checkpointBestScore >= 80 ? 'success' : 'neutral'}>
                    Cao nhất: {checkpointBestScore}%
                  </Badge>
                )}
              </div>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                Ôn tổng hợp 4 phần (Nghe · Đọc · Phản xạ Cụm từ · Nói 60s) và nhận Báo cáo Chẩn đoán lỗ hổng.
              </p>
            </div>
          </div>
          <Link to="/exam" className="shrink-0">
            <Button variant="primary" size="sm">
              <span>{checkpointBestScore !== null ? 'Thi lại Tổng hợp' : 'Vào Bài Thi #1'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Lesson Header */}
        <header className="pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <Badge tone="accent">{activeLesson.code}</Badge>
            {completedLessons.includes(activeLesson.id) && (
              <Badge tone="success">Đã hoàn thành</Badge>
            )}
          </div>
          <h1 className="font-editorial text-[28px] md:text-[32px] font-medium text-[var(--text-primary)] leading-tight">
            {activeLesson.titleVi}
          </h1>
          <p lang="en" className="text-[15px] font-medium text-[var(--text-tertiary)] mt-1">
            {activeLesson.titleEn}
          </p>
          <p className="mt-2 text-[14px] text-[var(--text-secondary)] leading-relaxed">
            {activeLesson.subtitleVi}
          </p>

          {/* 4-Step Logical Stepper */}
          <div
            role="tablist"
            aria-label="4 bước bài học Tiếng Anh"
            className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {STEPS.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStep(item.id)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 rounded-[7px] border text-left transition-colors cursor-pointer',
                    active
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span
                    className={cn(
                      'font-mono-meta text-[11px] font-semibold',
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

        {/* STEP 1 — Print-Script Editorial Dialogue + Shadowing & Role-Play */}
        {step === 0 && (
          <section className="editorial-card-fade space-y-5">
            {activeLesson.focusCalloutVi && (
              <div className="flex items-start gap-2.5 p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                <Info className="w-4 h-4 mt-0.5 text-[var(--accent-primary)] shrink-0" strokeWidth={1.6} />
                <span>{activeLesson.focusCalloutVi}</span>
              </div>
            )}

            {/* Shadowing & Role-Play Control Strip */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex items-center gap-2.5">
                <Button
                  variant={shadowingIdx !== null ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={startShadowing}
                >
                  {shadowingIdx !== null ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Dừng Shadowing (Câu {shadowingIdx + 1}/{activeLesson.dialogue.length})</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Phát Shadowing (+1.5s nghỉ)</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                <span className="text-[var(--text-tertiary)] inline-flex items-center gap-1 mr-1">
                  <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Đóng vai:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMutedSpeaker(null)}
                  className={cn(
                    'px-2 py-1 rounded-[5px] border text-[11.5px] cursor-pointer transition-colors',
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
                      'px-2 py-1 rounded-[5px] border text-[11.5px] cursor-pointer transition-colors',
                      mutedSpeaker === sp
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] font-medium'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    )}
                  >
                    Ẩn {sp}
                  </button>
                ))}
              </div>
            </div>
              <VoiceRecorder compact label="Thu âm Shadowing / Đóng vai giọng bạn" />
            </div>

            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {activeLesson.dialogue.map((line, idx) => {
                const isShadowActive = shadowingIdx === idx;
                const isHiddenRole = mutedSpeaker === line.speaker;
                return (
                  <div
                    key={`${line.speaker}-${idx}`}
                    className={cn(
                      'grid grid-cols-1 sm:grid-cols-[120px_1fr_auto] gap-3 sm:gap-5 px-5 py-5 items-start transition-colors',
                      isShadowActive && 'bg-[var(--accent-tint)]/45 border-l-2 border-l-[var(--accent-primary)]'
                    )}
                  >
                    <div className="pt-1">
                      <div className="font-mono-meta text-[11px] font-semibold tracking-[0.07em] text-[var(--accent-primary)]">
                        {line.speaker}
                      </div>
                      <div className="text-[11px] text-[var(--text-tertiary)]">{line.speakerRole}</div>
                    </div>

                    <div className="space-y-2.5 min-w-0">
                      {isHiddenRole ? (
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
                            <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                              {line.translationVi}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    <div className="sm:pt-1">
                      <AudioTrigger text={line.fullText} locale={accent} compact />
                    </div>
                  </div>
                );
              })}
            </div>

            {lecture && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                    <Mic className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span>Thử Thách Nói Ứng Dụng ({lecture.speakingChallenge.durationSec}s)</span>
                  </div>
                </div>
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  {lecture.speakingChallenge.promptVi}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {lecture.speakingChallenge.targetPhrases.map((p) => (
                    <Badge key={p} tone="outline">{p}</Badge>
                  ))}
                </div>
                <VoiceRecorder label="Thu âm bài nói ứng dụng của bạn" />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-[12.5px] text-[var(--text-tertiary)]">
                Bấm vào các cụm được đánh dấu để mở Giải phẫu Hình vị & Collocations.
              </span>
              <Button variant="primary" onClick={() => setStep(1)}>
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
                {lessonVocab.length} cụm từ & từ khóa trọng tâm · Bấm vào dòng để mở Giải phẫu Hình vị bên phải.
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
                          'inline-flex items-center gap-1 h-7 px-2.5 rounded-[6px] border text-[11.5px] font-medium cursor-pointer',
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

            {lecture && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                    <Mic className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span>Thử Thách Nói Ứng Dụng ({lecture.speakingChallenge.durationSec}s)</span>
                  </div>
                </div>
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  {lecture.speakingChallenge.promptVi}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {lecture.speakingChallenge.targetPhrases.map((p) => (
                    <Badge key={p} tone="outline">{p}</Badge>
                  ))}
                </div>
                <VoiceRecorder label="Thu âm bài nói ứng dụng của bạn" />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(0)}>
                ← Quay lại Hội thoại
              </Button>
              <Button variant="primary" onClick={() => setStep(2)}>
                <span>Sang Trục thời gian</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 3 — Deep Lecture: Core Concept + Timeline SVG + Mistake Clinic + Sentence Frames + Related Readings */}
        {step === 2 && (
          <section className="editorial-card-fade space-y-5">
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

            {activeLesson.grammar.map((pattern, idx) => (
              <article
                key={pattern.id}
                className="p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                    CẤU TRÚC 0{idx + 1}
                  </span>
                  <h2 className="text-[16.5px] font-semibold text-[var(--text-primary)]">
                    {pattern.titleVi}
                  </h2>
                </div>

                {/* Minimalist Swiss Timeline Aspect Diagram */}
                <TimelineAspectSvg
                  type={pattern.timelineType}
                  captionVi={pattern.timelineCaptionVi}
                />

                {/* Structural Formula Blocks */}
                <div className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
                  {pattern.formulaBlocks.map((block, bIdx) => (
                    <div key={`${block.label}-${bIdx}`} className="flex items-center gap-2">
                      <span
                        className={cn(
                          'px-3 py-1.5 rounded-[6px] border text-[13px] font-medium',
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

                <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed">
                  {pattern.explanationVi}
                </p>

                <div className="p-3.5 rounded-[7px] bg-[var(--bg-canvas)] border-l-2 border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)] block mb-1">
                    Đối chiếu tư duy Tiếng Việt
                  </span>
                  {pattern.contrastiveNoteVi}
                </div>

                <div className="pt-2 space-y-3">
                  {pattern.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="flex items-start justify-between gap-3 p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                    >
                      <div className="space-y-1.5">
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
                        <p className="text-[13px] text-[var(--text-secondary)]">{ex.translationVi}</p>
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
                      <div lang="en" className="text-[13.5px] text-[var(--semantic-danger)] line-through">
                        ✗ {m.wrongEn}
                      </div>
                      <div lang="en" className="text-[14px] font-semibold text-[var(--semantic-success)]">
                        ✓ {m.rightEn}
                      </div>
                      <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                        {m.whyVi}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 3 Reusable Sentence Frames */}
            {lecture && lecture.sentenceFrames.length > 0 && (
              <article className="p-4 sm:p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5">
                <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                  3 Khung Câu Ứng Dụng Thực Chiến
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
                      <div lang="en" className="font-mono-meta text-[12.5px] text-[var(--text-secondary)]">
                        {frame.patternEn}
                      </div>
                      <div className="flex items-start justify-between gap-3 pt-1">
                        <div>
                          <div lang="en" className="text-[14px] font-medium text-[var(--text-primary)]">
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

            {lecture && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                    <Mic className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span>Thử Thách Nói Ứng Dụng ({lecture.speakingChallenge.durationSec}s)</span>
                  </div>
                </div>
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  {lecture.speakingChallenge.promptVi}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {lecture.speakingChallenge.targetPhrases.map((p) => (
                    <Badge key={p} tone="outline">{p}</Badge>
                  ))}
                </div>
                <VoiceRecorder label="Thu âm bài nói ứng dụng của bạn" />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(1)}>
                ← Quay lại Cụm từ
              </Button>
              <Button variant="primary" onClick={() => setStep(3)}>
                <span>Làm Thực hành nhanh</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 4 — Active Recall Quiz */}
        {step === 3 && (
          <section className="editorial-card-fade space-y-5">
            {submitted && (
              <div
                className={cn(
                  'p-5 rounded-[10px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4',
                  scorePercent >= 80
                    ? 'bg-[var(--semantic-success-tint)] border-transparent text-[var(--semantic-success)]'
                    : 'bg-[var(--semantic-warning-tint)] border-transparent text-[var(--semantic-warning)]'
                )}
              >
                <div>
                  <div className="text-[15px] font-semibold">
                    Kết quả: {correctCount}/{activeLesson.quiz.length} câu đúng ({scorePercent}%)
                  </div>
                  <p className="text-[13px] mt-0.5 opacity-90">
                    {scorePercent >= 80
                      ? 'Đạt tiêu chuẩn hoàn thành bài học (≥ 80%). Tiến độ Tiếng Anh đã được lưu riêng.'
                      : 'Cần đạt tối thiểu 80% để đánh dấu hoàn thành. Xem giải thích bên dưới và thử lại.'}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm lại</span>
                </Button>
              </div>
            )}

            <div className="space-y-4">
              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = answers[q.id];
                return (
                  <article
                    key={q.id}
                    className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono-meta text-[11px] font-semibold text-[var(--text-tertiary)]">
                          CÂU 0{qIdx + 1}
                        </span>
                        <h3 className="mt-1 text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                          {q.promptVi}
                        </h3>
                      </div>
                      {q.stimulusEn && (
                        <div className="px-3 py-1.5 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center shrink-0">
                          <span lang="en" className="font-editorial text-[20px] text-[var(--text-primary)] block leading-tight">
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
                              'px-3.5 py-2.5 rounded-[7px] border text-left text-[13.5px] transition-colors',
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
            </div>

            {lecture && (
              <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                    <Mic className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span>Thử Thách Nói Ứng Dụng ({lecture.speakingChallenge.durationSec}s)</span>
                  </div>
                </div>
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  {lecture.speakingChallenge.promptVi}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {lecture.speakingChallenge.targetPhrases.map((p) => (
                    <Badge key={p} tone="outline">{p}</Badge>
                  ))}
                </div>
                <VoiceRecorder label="Thu âm bài nói ứng dụng của bạn" />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(2)}>
                ← Quay lại Trục thời gian
              </Button>
              {!submitted && (
                <Button
                  variant="primary"
                  disabled={Object.keys(answers).length < activeLesson.quiz.length}
                  onClick={handleSubmitQuiz}
                >
                  Nộp bài kiểm chứng ({Object.keys(answers).length}/{activeLesson.quiz.length})
                </Button>
              )}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
