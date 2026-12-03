import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Headphones,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { ENGLISH_CHECKPOINT_EXAMS, type ExamMcqQuestion } from '@langs/english/data/checkpointExam';
import { loadSciqQuizBank, type SciqQuizBank, type SciqQuizItem } from '@langs/english/data/loader';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { VoiceRecorder } from '@ds/patterns/VoiceRecorder';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { useAppStore } from '@core/stores/useAppStore';
import { cn } from '@shared/cn';

const EXAM_PARTS = [
  { id: 0, code: '01', label: 'Nghe hiểu', weight: '25%' },
  { id: 1, code: '02', label: 'Đọc luận', weight: '30%' },
  { id: 2, code: '03', label: 'Phản xạ Cụm từ', weight: '25%' },
  { id: 3, code: '04', label: 'Nói & Rubric', weight: '20%' },
] as const;

export function EnglishCheckpointExamView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const examParam = searchParams.get('exam');
  const exam = useMemo(
    () =>
      ENGLISH_CHECKPOINT_EXAMS.find((e) => e.id === examParam) ??
      ENGLISH_CHECKPOINT_EXAMS[0],
    [examParam]
  );
  const coveredRangeLabel = `${exam.coveredUnits[0]}–${exam.coveredUnits[exam.coveredUnits.length - 1]}`;
  const accent = useAppStore((s) => s.data.prefsByLang.en.englishAccent ?? 'en-US');
  const [sciqMode, setSciqMode] = useState(false);
  const [sciqBank, setSciqBank] = useState<SciqQuizBank | null>(null);
  const [sciqCategory, setSciqCategory] = useState<string>('all');
  const [sciqQuestions, setSciqQuestions] = useState<SciqQuizItem[]>([]);
  const [sciqAnswers, setSciqAnswers] = useState<Record<string, number>>({});
  const [sciqSubmitted, setSciqSubmitted] = useState(false);

  const pickSciqSet = (bank: SciqQuizBank, cat: string) => {
    const pool = cat === 'all' ? bank.items : bank.items.filter((i) => i.cat === cat);
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setSciqQuestions(copy.slice(0, 10));
    setSciqAnswers({});
    setSciqSubmitted(false);
  };

  useEffect(() => {
    if (!sciqMode || sciqBank) return;
    void loadSciqQuizBank().then((bank) => {
      if (bank) {
        setSciqBank(bank);
        pickSciqSet(bank, sciqCategory);
      }
    });
  }, [sciqMode, sciqBank, sciqCategory]);
  const markLessonCompleted = useAppStore((s) => s.markLessonCompleted);
  const saveMultipleVocabToSrs = useAppStore((s) => s.saveMultipleVocabToSrs);
  const bestScore = useAppStore((s) => s.data.quizScoresByLang.en[exam.id] ?? null);

  const [part, setPart] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [rubricChecked, setRubricChecked] = useState<Record<string, boolean>>({});
  const [usedPhrases, setUsedPhrases] = useState<Record<string, boolean>>({});
  const [showModelSpeaking, setShowModelSpeaking] = useState(false);
  const [timerSec, setTimerSec] = useState<number>(exam.speaking.durationSec);
  const [timerRunning, setTimerRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerSec <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimerSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSec]);

  const allMcq: ExamMcqQuestion[] = useMemo(
    () => [
      ...exam.listening.questions,
      ...exam.reading.questions,
      ...exam.useOfEnglish.questions,
    ],
    [exam]
  );

  const answeredMcqCount = allMcq.filter((q) => answers[q.id] !== undefined).length;

  // Weighted Diagnostic Breakdown
  const scores = useMemo(() => {
    const countCorrect = (qs: ExamMcqQuestion[]) =>
      qs.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0);

    const lCorrect = countCorrect(exam.listening.questions);
    const rCorrect = countCorrect(exam.reading.questions);
    const uCorrect = countCorrect(exam.useOfEnglish.questions);
    const sChecked = exam.speaking.rubric.filter((r) => rubricChecked[r.id]).length;

    const lPct = Math.round((lCorrect / exam.listening.questions.length) * 100);
    const rPct = Math.round((rCorrect / exam.reading.questions.length) * 100);
    const uPct = Math.round((uCorrect / exam.useOfEnglish.questions.length) * 100);
    const sPct = Math.round((sChecked / exam.speaking.rubric.length) * 100);

    const totalPct = Math.round(lPct * 0.25 + rPct * 0.3 + uPct * 0.25 + sPct * 0.2);

    const missedQuestions = allMcq.filter((q) => answers[q.id] !== q.correctIndex);
    const missedVocabIds = Array.from(
      new Set(missedQuestions.map((q) => q.relatedVocabId).filter((v): v is string => Boolean(v)))
    );

    const unitMap = new Map<string, { unitId: string; label: string; correct: number; total: number }>();
    for (const q of allMcq) {
      const entry = unitMap.get(q.unitId) ?? {
        unitId: q.unitId,
        label: q.unitLabel.split('·')[0].trim(),
        correct: 0,
        total: 0,
      };
      entry.total += 1;
      if (answers[q.id] === q.correctIndex) entry.correct += 1;
      unitMap.set(q.unitId, entry);
    }

    return {
      lCorrect,
      rCorrect,
      uCorrect,
      sChecked,
      lPct,
      rPct,
      uPct,
      sPct,
      totalPct,
      missedQuestions,
      missedVocabIds,
      unitBreakdown: Array.from(unitMap.values()),
    };
  }, [allMcq, answers, exam, rubricChecked]);

  const handleSubmitExam = () => {
    setTimerRunning(false);
    setSubmitted(true);
    markLessonCompleted(exam.id, scores.totalPct);
    window.scrollTo?.(0, 0);
  };

  const handleRetake = () => {
    setAnswers({});
    setRubricChecked({});
    setUsedPhrases({});
    setShowModelSpeaking(false);
    setTimerSec(exam.speaking.durationSec);
    setTimerRunning(false);
    setSubmitted(false);
    setPart(0);
  };

  const renderMcqBlock = (questions: ExamMcqQuestion[], startNum: number) => (
    <div className="space-y-4">
      {questions.map((q, idx) => {
        const chosen = answers[q.id];
        return (
          <article
            key={q.id}
            className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                CÂU {String(startNum + idx).padStart(2, '0')}
              </span>
              <Badge tone="outline">{q.unitLabel}</Badge>
            </div>

            <h3 className="text-[15px] font-medium text-[var(--text-primary)] leading-snug">
              {q.promptVi}
            </h3>

            {q.stimulusEn && (
              <div className="inline-block px-3 py-1.5 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] font-mono-meta text-[13px] text-[var(--accent-primary)]">
                {q.stimulusEn}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {q.options.map((opt, oIdx) => {
                const isPicked = chosen === oIdx;
                const isCorrect = oIdx === q.correctIndex;
                let style =
                  'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';

                if (!submitted && isPicked) {
                  style =
                    'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-medium';
                } else if (submitted && isCorrect) {
                  style =
                    'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium';
                } else if (submitted && isPicked && !isCorrect) {
                  style =
                    'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)]';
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
              <p className="text-[13px] text-[var(--text-secondary)] pt-2.5 border-t border-[var(--border-subtle)] leading-relaxed">
                <strong className="text-[var(--text-primary)]">Giải thích:</strong> {q.explanationVi}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );

  const handleSelectExam = (nextId: string) => {
    const nextExam = ENGLISH_CHECKPOINT_EXAMS.find((e) => e.id === nextId) ?? ENGLISH_CHECKPOINT_EXAMS[0];
    if (nextExam.id === exam.id && searchParams.get('exam') === nextExam.id) return;
    setSearchParams({ exam: nextExam.id }, { replace: true });
  };

  useEffect(() => {
    setSciqMode(false);
    setAnswers({});
    setRubricChecked({});
    setUsedPhrases({});
    setShowModelSpeaking(false);
    setTimerSec(exam.speaking.durationSec);
    setTimerRunning(false);
    setSubmitted(false);
    setPart(0);
  }, [exam.id, exam.speaking.durationSec]);

  return (
    <AppShell
      breadcrumb={
        exam.id === 'en-checkpoint-3'
          ? 'Bài thi Tổng hợp #3'
          : exam.id === 'en-checkpoint-2'
            ? 'Bài thi Tổng hợp #2'
            : 'Bài thi Tổng hợp #1'
      }
      topbarControls={<StudyToolbarControls audioOnly />}
    >
      <div className="mx-auto max-w-[840px] px-3.5 py-5 sm:px-5 md:px-10 md:py-9 space-y-6 md:space-y-7">
        {/* Exam Switcher */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1">
          {ENGLISH_CHECKPOINT_EXAMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSciqMode(false);
                handleSelectExam(item.id);
              }}
              className={cn(
                'px-3 py-1.5 rounded-[7px] border text-[12.5px] font-medium transition-colors cursor-pointer',
                !sciqMode && item.id === exam.id
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              )}
            >
              Checkpoint #{idx + 1} · {item.coveredUnits[0]}–{item.coveredUnits[item.coveredUnits.length - 1]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSciqMode(true)}
            className={cn(
              'px-3 py-1.5 rounded-[7px] border text-[12.5px] font-medium transition-colors cursor-pointer',
              sciqMode
                ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            )}
          >
            Ngân hàng Khoa học ({sciqBank ? sciqBank.total : '760+'} câu · Sinh đề 10 câu)
          </button>
        </div>

        {sciqMode && sciqBank && (
          <section className="editorial-card-fade space-y-5">
            <div className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-[24px] font-medium text-[var(--text-primary)]">
                    Ngân hàng Đề Thi Khoa Học Tự Động ({sciqBank.total} câu)
                  </h2>
                  <p className="text-[13px] text-[var(--text-secondary)]">
                    Mỗi lần bấm "Sinh đề mới" chọn ngẫu nhiên 10 câu từ kho AllenAI SciQ kèm giải thích khoa học.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={() => pickSciqSet(sciqBank, sciqCategory)}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sinh đề mới 10 câu</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['all', ...Object.keys(sciqBank.categories)].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSciqCategory(cat);
                      pickSciqSet(sciqBank, cat);
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium cursor-pointer',
                      sciqCategory === cat
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    )}
                  >
                    {cat === 'all' ? `Tất cả (${sciqBank.total})` : `${cat} (${sciqBank.categories[cat]})`}
                  </button>
                ))}
              </div>
            </div>

            {sciqSubmitted && (
              <div className="p-4 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)] flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Kết quả: {sciqQuestions.filter((q) => sciqAnswers[q.id] === q.ans).length}/{sciqQuestions.length} câu đúng
                </span>
                <Button variant="secondary" size="sm" onClick={() => pickSciqSet(sciqBank, sciqCategory)}>
                  Làm đề khác
                </Button>
              </div>
            )}

            <div className="space-y-4">
              {sciqQuestions.map((q, idx) => {
                const chosen = sciqAnswers[q.id];
                return (
                  <article
                    key={q.id}
                    className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                        CÂU {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Badge tone="outline">{q.cat}</Badge>
                    </div>
                    <h3 lang="en" className="text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                      {q.q}
                    </h3>
                    <div className="space-y-1.5">
                      {q.opts.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = oIdx === q.ans;
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={sciqSubmitted}
                            onClick={() => setSciqAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                            lang="en"
                            className={cn(
                              'w-full text-left px-3 py-2 rounded-[7px] border text-[13.5px] transition-colors cursor-pointer',
                              !sciqSubmitted && isSelected && 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-medium',
                              !sciqSubmitted && !isSelected && 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)]',
                              sciqSubmitted && isCorrect && 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium',
                              sciqSubmitted && isSelected && !isCorrect && 'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)]'
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {sciqSubmitted && (
                      <p lang="en" className="text-[12.5px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)] leading-relaxed">
                        <strong className="text-[var(--text-primary)]">Explanation:</strong> {q.exp}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            {!sciqSubmitted && sciqQuestions.length > 0 && (
              <div className="flex justify-end">
                <Button variant="primary" size="lg" onClick={() => setSciqSubmitted(true)}>
                  Nộp đề 10 câu
                </Button>
              </div>
            )}
          </section>
        )}

        {!sciqMode && (
        <>

        {/* Back Link + Exam Header */}
        <header className="pb-6 border-b border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/lessons"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại Lộ trình Bài học</span>
            </Link>
            <div className="flex items-center gap-2">
              <Badge tone="accent">{exam.code}</Badge>
              {bestScore !== null && (
                <Badge tone={bestScore >= exam.passThresholdPercent ? 'success' : 'neutral'}>
                  Cao nhất: {bestScore}%
                </Badge>
              )}
            </div>
          </div>

          <div>
            <h1 className="font-editorial text-[28px] md:text-[34px] font-medium text-[var(--text-primary)] leading-tight">
              {exam.titleVi}
            </h1>
            <p lang="en" className="text-[14.5px] text-[var(--text-tertiary)] mt-1">
              {exam.titleEn}
            </p>
            <p className="mt-2 text-[14px] text-[var(--text-secondary)] leading-relaxed">
              {exam.subtitleVi}
            </p>
          </div>

          {/* 4-Part Exam Stepper */}
          <div role="tablist" aria-label="4 phần bài thi tổng hợp" className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {EXAM_PARTS.map((item) => {
              const active = part === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPart(item.id)}
                  className={cn(
                    'p-3 rounded-[8px] border text-left transition-colors cursor-pointer',
                    active
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-meta text-[10.5px] font-semibold text-[var(--accent-primary)]">
                      PHẦN {item.code}
                    </span>
                    <span className="font-mono-meta text-[10.5px] text-[var(--text-tertiary)]">
                      {item.weight}
                    </span>
                  </div>
                  <div className="mt-1 text-[13px] font-medium truncate">{item.label}</div>
                </button>
              );
            })}
          </div>
        </header>

        {/* DIAGNOSTIC SCORE REPORT (Shown after submitting) */}
        {submitted && (
          <section
            aria-label="Báo cáo Chẩn đoán 4 Kỹ năng"
            className="editorial-card-fade p-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
              <div className="flex items-start gap-3.5">
                <div
                  className={cn(
                    'w-11 h-11 rounded-[8px] flex items-center justify-center shrink-0',
                    scores.totalPct >= exam.passThresholdPercent
                      ? 'bg-[var(--semantic-success-tint)] text-[var(--semantic-success)]'
                      : 'bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)]'
                  )}
                >
                  <Award className="w-5 h-5" strokeWidth={1.7} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-editorial text-[24px] font-medium text-[var(--text-primary)] leading-tight">
                      Tổng điểm: {scores.totalPct}%
                    </h2>
                    <Badge tone={scores.totalPct >= exam.passThresholdPercent ? 'success' : 'warning'}>
                      {scores.totalPct >= exam.passThresholdPercent ? 'Đạt chuẩn Vượt Chặng' : 'Cần củng cố thêm'}
                    </Badge>
                  </div>
                  <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                    {scores.totalPct >= exam.passThresholdPercent
                      ? `Bạn đã hấp thụ vững chắc cụm kiến thức ${coveredRangeLabel} và sẵn sàng tiến sâu chặng kế tiếp.`
                      : 'Xem phân tích lỗ hổng theo từng kỹ năng & Unit bên dưới để ôn trúng điểm yếu.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {scores.missedVocabIds.length > 0 && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => saveMultipleVocabToSrs(scores.missedVocabIds, 'en')}
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Đẩy {scores.missedVocabIds.length} từ sai vào SRS</span>
                  </Button>
                )}
                <Button variant="secondary" size="sm" onClick={handleRetake}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thi lại</span>
                </Button>
              </div>
            </div>

            {/* 4-Skill Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Nghe hiểu (25%)', pct: scores.lPct, detail: `${scores.lCorrect}/${exam.listening.questions.length} câu` },
                { label: 'Đọc luận (30%)', pct: scores.rPct, detail: `${scores.rCorrect}/${exam.reading.questions.length} câu` },
                { label: 'Phản xạ Cụm từ (25%)', pct: scores.uPct, detail: `${scores.uCorrect}/${exam.useOfEnglish.questions.length} câu` },
                { label: 'Nói & Rubric (20%)', pct: scores.sPct, detail: `${scores.sChecked}/${exam.speaking.rubric.length} tiêu chí` },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[var(--text-primary)]">{bar.label}</span>
                    <span className="font-mono-meta text-[var(--text-secondary)]">
                      {bar.pct}% · {bar.detail}
                    </span>
                  </div>
                  <div className="h-[5px] w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Unit-by-Unit Diagnostic Trace */}
            <div className="pt-4 border-t border-[var(--border-subtle)]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)] mb-3">
                Truy vết theo từng Bài học ({coveredRangeLabel})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {scores.unitBreakdown.map((u) => {
                  const pct = Math.round((u.correct / u.total) * 100);
                  const weak = pct < 80;
                  return (
                    <Link
                      key={u.unitId}
                      to={`/lessons?unit=${u.unitId}`}
                      className={cn(
                        'p-3 rounded-[8px] border transition-colors block',
                        weak
                          ? 'bg-[var(--semantic-warning-tint)] border-transparent'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-meta text-[11px] font-semibold text-[var(--text-primary)]">
                          {u.label}
                        </span>
                        <span className="font-mono-meta text-[12px] font-semibold text-[var(--accent-primary)]">
                          {u.correct}/{u.total}
                        </span>
                      </div>
                      <div className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
                        {weak ? 'Cần ôn lại bài này →' : 'Nắm vững ✓'}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* PART 1: LISTENING */}
        {part === 0 && (
          <section className="editorial-card-fade space-y-5">
            <div className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
                  <Headphones className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
                  <span>Phần 1 · Nghe hiểu Tổng hợp (Ẩn lời thoại)</span>
                </div>
                <AudioTrigger text={exam.listening.fullTranscript} locale={accent} label="Nghe đoạn hội thoại" />
              </div>
              <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                {exam.listening.contextVi}
              </p>

              {submitted && (
                <details className="pt-3 border-t border-[var(--border-subtle)]" open>
                  <summary className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)] cursor-pointer">
                    Transcript đối chiếu sau khi nộp bài
                  </summary>
                  <div className="mt-3 space-y-2 text-[13.5px]">
                    {exam.listening.scriptLines.map((line, i) => (
                      <p key={i} className="text-[var(--text-secondary)] leading-relaxed">
                        <strong className="font-mono-meta text-[11.5px] text-[var(--text-primary)] mr-2">
                          {line.speaker}:
                        </strong>
                        <span lang="en">{line.text}</span>
                      </p>
                    ))}
                  </div>
                </details>
              )}
            </div>

            {renderMcqBlock(exam.listening.questions, 1)}

            <div className="flex justify-end pt-2">
              <Button variant="primary" onClick={() => setPart(1)}>
                <span>Sang Phần 2 · Đọc luận</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </section>
        )}

        {/* PART 2: READING */}
        {part === 1 && (
          <section className="editorial-card-fade space-y-5">
            <article className="p-6 md:p-8 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 lang="en" className="font-editorial text-[24px] font-medium text-[var(--text-primary)]">
                    {exam.reading.titleEn}
                  </h2>
                  <p className="text-[13.5px] text-[var(--text-tertiary)] mt-0.5">{exam.reading.titleVi}</p>
                </div>
                <AudioTrigger text={exam.reading.paragraphs.join(' ')} locale={accent} label="Nghe bài đọc" />
              </div>

              <div className="space-y-4">
                {exam.reading.paragraphs.map((p, i) => (
                  <p key={i} lang="en" className="font-editorial text-[17.5px] leading-[1.7] text-[var(--text-primary)]">
                    {p}
                  </p>
                ))}
              </div>
            </article>

            {renderMcqBlock(exam.reading.questions, 1 + exam.listening.questions.length)}

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setPart(0)}>
                ← Quay lại Nghe hiểu
              </Button>
              <Button variant="primary" onClick={() => setPart(2)}>
                <span>Sang Phần 3 · Phản xạ Cụm từ</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </section>
        )}

        {/* PART 3: USE OF ENGLISH */}
        {part === 2 && (
          <section className="editorial-card-fade space-y-5">
            <p className="text-[14px] text-[var(--text-secondary)]">{exam.useOfEnglish.introVi}</p>
            {renderMcqBlock(
              exam.useOfEnglish.questions,
              1 + exam.listening.questions.length + exam.reading.questions.length
            )}

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setPart(1)}>
                ← Quay lại Đọc luận
              </Button>
              <Button variant="primary" onClick={() => setPart(3)}>
                <span>Sang Phần 4 · Nói & Rubric</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </section>
        )}

        {/* PART 4: SPEAKING + 60s TIMER + MODEL AUDIO + RUBRIC */}
        {part === 3 && (
          <section className="editorial-card-fade space-y-5">
            <article className="p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge tone="accent">Nhiệm vụ Nói {exam.speaking.durationSec} giây</Badge>
                <div className="flex items-center gap-2">
                  <span className="font-mono-meta inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13px] font-semibold text-[var(--text-primary)]">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    {String(Math.floor(timerSec / 60)).padStart(2, '0')}:
                    {String(timerSec % 60).padStart(2, '0')}
                  </span>
                  <Button
                    variant={timerRunning ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setTimerRunning((v) => !v)}
                  >
                    {timerRunning ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerRunning ? 'Dừng' : 'Bấm giờ'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSec(exam.speaking.durationSec);
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <p className="text-[15px] text-[var(--text-primary)] leading-relaxed">
                {exam.speaking.scenarioVi}
              </p>

              {/* Target Phrases Checklist */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)]">
                  Cụm từ mục tiêu (bấm đánh dấu khi bạn đã nói ra thành tiếng)
                </div>
                <div className="flex flex-wrap gap-2">
                  {exam.speaking.targetPhrases.map((phrase) => {
                    const checked = Boolean(usedPhrases[phrase]);
                    return (
                      <button
                        key={phrase}
                        type="button"
                        onClick={() => setUsedPhrases((p) => ({ ...p, [phrase]: !p[phrase] }))}
                        lang="en"
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-[13px] transition-colors cursor-pointer',
                          checked
                            ? 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-border)]'
                        )}
                      >
                        {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>{phrase}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <VoiceRecorder
                label="Thu âm bài nói của bạn để tự nghe lại và chấm Rubric"
                locale={accent}
                targetPhrases={exam.speaking.targetPhrases}
                onPhraseMatched={(phrase) =>
                  setUsedPhrases((prev) => (prev[phrase] ? prev : { ...prev, [phrase]: true }))
                }
              />

              {/* Model Answer Reveal */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => setShowModelSpeaking((v) => !v)}
                  >
                    {showModelSpeaking ? 'Ẩn bài nói mẫu' : 'Mở Bài nói mẫu chuẩn (Model Answer)'}
                  </Button>
                  {showModelSpeaking && (
                    <AudioTrigger text={exam.speaking.modelAnswerEn} locale={accent} label="Nghe bài nói mẫu" />
                  )}
                </div>

                {showModelSpeaking && (
                  <div className="editorial-card-fade p-4 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
                    <p lang="en" className="font-editorial text-[16.5px] leading-relaxed text-[var(--text-primary)]">
                      {exam.speaking.modelAnswerEn}
                    </p>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      {exam.speaking.modelAnswerVi}
                    </p>
                  </div>
                )}
              </div>

              {/* Self-Evaluation Rubric (4 Criteria = 20% Exam Weight) */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)]">
                  Rubric tự đánh giá sau khi nói & đối chiếu mẫu (mỗi tiêu chí 5%)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {exam.speaking.rubric.map((item) => {
                    const checked = Boolean(rubricChecked[item.id]);
                    return (
                      <label
                        key={item.id}
                        className={cn(
                          'flex items-start gap-2.5 p-3 rounded-[8px] border cursor-pointer transition-colors',
                          checked
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                        )}
                      >
                        <input
                          type="checkbox"
                          disabled={submitted}
                          checked={checked}
                          onChange={(e) =>
                            setRubricChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))
                          }
                          className="mt-1 accent-[var(--accent-primary)]"
                        />
                        <div>
                          <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                            {item.labelVi}
                          </div>
                          <div className="text-[12px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                            {item.detailVi}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </article>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button variant="ghost" onClick={() => setPart(2)}>
                ← Quay lại Phản xạ Cụm từ
              </Button>

              {!submitted && (
                <Button variant="primary" size="lg" onClick={handleSubmitExam}>
                  <span>
                    Nộp Bài Thi & Xem Chẩn Đoán ({answeredMcqCount}/{allMcq.length} câu trắc nghiệm)
                  </span>
                </Button>
              )}
            </div>
          </section>
        )}
        </>
        )}
      </div>
    </AppShell>
  );
}
