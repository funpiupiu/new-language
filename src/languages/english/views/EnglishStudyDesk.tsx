import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Flame, Headphones, MessageSquare, Mic, PenLine, RotateCw, Search, Sparkles, Timer, Video } from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { useAppStore } from '@core/stores/useAppStore';
import { getStudyDateString, isCardDue } from '@core/srs/engine';
import { ENGLISH_CLUSTERS, ENGLISH_LESSONS } from '@langs/english/data/lessons';
import { ENGLISH_GRADED_TEXTS } from '@langs/english/data/readings';
import { ENGLISH_CHECKPOINT_EXAMS } from '@langs/english/data/checkpointExam';
import {
  ENGLISH_CONNECTED_SPEECH,
  ENGLISH_MINIMAL_PAIRS,
  ENGLISH_ROOT_FAMILIES,
} from '@langs/english/data/foundations';
import { ENGLISH_VOCAB_MAP } from '@langs/english/data/vocab';
import { StressPatternBar } from '@langs/english/components/MorphemeBox';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

const TOTAL_ENGLISH_READINGS = ENGLISH_GRADED_TEXTS.length + 30 + 95; // 8 core + 30 science + 95 multi-domain knowledge shards

const LEDGER_SHADES = [
  'bg-[var(--bg-subtle)] border-[var(--border-subtle)]',
  'bg-[var(--accent-tint)] border-[var(--accent-border)]',
  'bg-[var(--accent-primary)]/45 border-transparent',
  'bg-[var(--accent-primary)] border-transparent',
];

function buildLast84DaysLedger(activityByDate: Record<string, number>) {
  const days: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 }> = [];
  const today = new Date();
  for (let offset = 83; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const count = activityByDate[key] ?? 0;
    const level: 0 | 1 | 2 | 3 = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : 3;
    days.push({ date: key, count, level });
  }
  return days;
}

function computeConsecutiveStreak(activityByDate: Record<string, number>): number {
  const toIso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const cursor = new Date();
  // If user hasn't studied yet today, count streak ending yesterday so they see what's at stake
  if (!activityByDate[toIso(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while ((activityByDate[toIso(cursor)] ?? 0) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const DAILY_ACTION_GOAL = 5;
const EMPTY_RECORD: Record<string, number> = {};

export function EnglishStudyDesk() {
  const prefs = useAppStore((s) => s.data.prefsByLang.en);
  const accent = prefs.englishAccent ?? 'en-US';
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const completedLessons = useAppStore((s) => s.data.completedLessonsByLang.en);
  const quizScores = useAppStore((s) => s.data.quizScoresByLang.en);
  const rawActivityByDate = useAppStore((s) => s.data.activityByDate);
  const rawReadReadings = useAppStore((s) => s.data.readReadingsByLang?.en);
  const rawDailyMissionByDate = useAppStore((s) => s.data.dailyMissionByDate);
  const activityByDate = rawActivityByDate ?? EMPTY_RECORD;
  const readReadings = rawReadReadings ?? EMPTY_RECORD;
  const todayMission = rawDailyMissionByDate?.[getStudyDateString()];
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const setQuickLookupOpen = useAppStore((s) => s.setQuickLookupOpen);

  const dueCards = srsCards.filter((card) => isCardDue(card));
  const masteredCount = srsCards.filter((card) => card.state === 'mastered').length;
  const readCount = Object.keys(readReadings).length;

  // Deterministic daily rotation across all curated deep vocabulary entries
  const wordOfDay = useMemo(() => {
    const allCurated = Object.values(ENGLISH_VOCAB_MAP);
    const now = new Date();
    const daySeed = now.getFullYear() * 372 + now.getMonth() * 31 + now.getDate();
    return allCurated[daySeed % allCurated.length] ?? ENGLISH_VOCAB_MAP.en_lucid;
  }, []);

  const ledgerDays = useMemo(() => buildLast84DaysLedger(activityByDate), [activityByDate]);
  const todayActions = ledgerDays[ledgerDays.length - 1]?.count ?? 0;
  const streakDays = useMemo(() => computeConsecutiveStreak(activityByDate), [activityByDate]);
  const dailyGoalPct = Math.min(100, Math.round((todayActions / DAILY_ACTION_GOAL) * 100));

  const activeLesson =
    ENGLISH_LESSONS.find((l) => l.status === 'available' && !completedLessons.includes(l.id)) ??
    ENGLISH_LESSONS[0];

  const availableLessonsCount = ENGLISH_LESSONS.filter((l) => l.status === 'available').length;
  const completedUnitCount = ENGLISH_LESSONS.filter((l) => completedLessons.includes(l.id)).length;
  const completedPercent = Math.round((completedUnitCount / ENGLISH_LESSONS.length) * 100);

  // Daily 10-Min Guided Mission (Zero-Friction Entry Point)
  const missionSteps = [
    {
      id: 'srs',
      index: 1,
      minutes: '3 phút',
      title: dueCards.length > 0 ? `Ôn ${dueCards.length} thẻ SRS đến hạn` : 'Ôn thẻ SRS hôm nay',
      subtitle: dueCards.length > 0 ? 'Khóa chặt từ vựng trước khi rơi vào đường cong quên.' : 'Hàng đợi SRS hôm nay đã sạch bóng!',
      to: '/review',
      cta: 'Ôn ngay',
      done: Boolean(todayMission?.srsDone || dueCards.length === 0),
      icon: RotateCw,
    },
    {
      id: 'active_vocab',
      index: 2,
      minutes: '3 phút',
      title: `Đặt 1 câu với "${wordOfDay.word}"`,
      subtitle: 'Biến từ mục tiêu hôm nay thành vốn nói chủ động + AI chấm bản xứ.',
      to: `/dictionary?practice=${encodeURIComponent(wordOfDay.id)}`,
      cta: 'Đặt câu',
      done: Boolean(todayMission?.activeVocabDone),
      icon: PenLine,
    },
    {
      id: 'speaking',
      index: 3,
      minutes: '4 phút',
      title: 'Phản xạ Hội thoại Gia sư AI',
      subtitle: 'Nói hoặc chat 2–3 lượt tự nhiên, nhận sửa diễn đạt tức thì.',
      to: '/ai',
      cta: 'Vào chat AI',
      done: Boolean(todayMission?.speakingDone),
      icon: Sparkles,
    },
  ];
  const completedMissionCount = missionSteps.filter((s) => s.done).length;
  const missionPercent = Math.round((completedMissionCount / missionSteps.length) * 100);
  const nextMissionStep = missionSteps.find((s) => !s.done) ?? null;

  return (
    <AppShell breadcrumb="Bàn học">
      <div className="mx-auto max-w-[920px] px-3.5 py-6 sm:px-5 md:px-10 md:py-11 space-y-8 md:space-y-10">
        {/* Editorial Header + Word of the Day ("lucid") */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--border-subtle)]">
          <div className="min-w-0 max-w-[520px]">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--accent-primary)]">
                Tiếng Anh · CEFR A2–B2
              </span>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="text-[12px] text-[var(--text-tertiary)]">Oxford Slate</span>
            </div>
            <h1 className="font-editorial text-[32px] md:text-[36px] font-medium leading-[1.2] text-[var(--text-primary)]">
              Tiếng Anh sắc bén từ gốc từ, ngữ âm và cụm từ tự nhiên.
            </h1>
            <p className="mt-2.5 text-[14.5px] text-[var(--text-secondary)] leading-relaxed">
              Không dịch từng chữ rời rạc — làm chủ cặp âm IPA, giải phẫu gốc Latin–Hy Lạp, tư duy trục thời gian và đọc hiểu bài luận mạch lạc.
            </p>
          </div>

          {/* Word of the Day Card (Oxford Editorial Lexicon Style) */}
          <div className="p-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0 w-full lg:w-auto lg:min-w-[248px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                Từ trong ngày · {wordOfDay.levelCode}
              </span>
              <AudioTrigger text={wordOfDay.word} locale={accent} compact />
            </div>

            <div className="mt-2 flex items-baseline gap-2">
              <button
                type="button"
                onClick={() => inspectVocab(wordOfDay.id)}
                lang="en"
                className="font-editorial text-[26px] font-medium leading-none text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
              >
                {wordOfDay.word}
              </button>
              <span className="font-pinyin text-[12.5px] text-[var(--text-tertiary)]">
                {wordOfDay.ipaUs}
              </span>
            </div>

            <p className="mt-1.5 text-[12.5px] text-[var(--text-secondary)] line-clamp-2 max-w-[230px]">
              {wordOfDay.meaningVi}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
              <StressPatternBar syllables={wordOfDay.syllables} compact />
              <button
                type="button"
                onClick={() => inspectVocab(wordOfDay.id)}
                className="text-[11.5px] font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Giải phẫu →
              </button>
            </div>
          </div>
        </header>

        {/* Daily 10-Minute Guided Session (Zero-Friction Routine) */}
        <section
          aria-label="Phiên học 10 phút hôm nay"
          className="p-5 sm:p-6 rounded-[12px] border border-[var(--accent-border)] bg-gradient-to-br from-[var(--bg-surface)] to-[var(--accent-tint)]/35 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">
                  <Timer className="w-3 h-3 inline mr-1" />
                  Phiên học 10 phút hôm nay
                </Badge>
                <span className="font-mono-meta text-[12px] font-semibold text-[var(--text-secondary)]">
                  {completedMissionCount}/3 chặng hoàn tất ({missionPercent}%)
                </span>
              </div>
              <h2 className="font-editorial text-[20px] sm:text-[22px] font-medium text-[var(--text-primary)] leading-snug">
                {nextMissionStep
                  ? 'Không cần nghĩ hôm nay học gì — đi trọn 3 chặng ngắn này là đủ tiến bộ.'
                  : 'Tuyệt vời! Bạn đã hoàn thành trọn vẹn Phiên học 10 phút hôm nay.'}
              </h2>
            </div>

            <Link
              to={nextMissionStep ? nextMissionStep.to : `/lessons?unit=${activeLesson.id}`}
              className="shrink-0"
            >
              <Button variant="primary" size="md">
                <span>{nextMissionStep ? `Bắt đầu Chặng ${nextMissionStep.index}` : 'Học tiếp Bài chính'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Button>
            </Link>
          </div>

          <div className="h-[4px] w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${Math.max(6, missionPercent)}%` }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {missionSteps.map((step) => {
              const Icon = step.icon;
              return (
                <Link
                  key={step.id}
                  to={step.to}
                  className={cn(
                    'group p-3.5 rounded-[9px] border transition-colors flex flex-col justify-between gap-2.5',
                    step.done
                      ? 'bg-[var(--semantic-success-tint)]/55 border-[var(--semantic-success)]/35'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]'
                  )}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                        {step.done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)]" />
                        ) : (
                          <Icon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                        )}
                        <span>Chặng {step.index} · {step.minutes}</span>
                      </span>
                      {step.done && (
                        <span className="text-[11px] font-semibold text-[var(--semantic-success)]">Xong</span>
                      )}
                    </div>
                    <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                      {step.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent-primary)]">
                    <span>{step.done ? 'Làm thêm' : step.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Hero Focus Row (7:3 Architectural Split) */}
        <section aria-label="Tiêu điểm hôm nay" className="grid grid-cols-1 lg:grid-cols-10 gap-4">
          <article className="lg:col-span-7 p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <Badge tone="accent">{activeLesson.code}</Badge>
                <span className="font-mono-meta text-[12px] text-[var(--text-tertiary)]">
                  ~{activeLesson.estimatedMinutes} phút · 4 bước
                </span>
              </div>

              <div className="mt-4 space-y-1">
                <h2 className="font-editorial text-[24px] font-medium text-[var(--text-primary)] leading-snug">
                  {activeLesson.titleVi}
                </h2>
                <p lang="en" className="text-[14.5px] font-medium text-[var(--text-tertiary)]">
                  {activeLesson.titleEn}
                </p>
              </div>

              <p className="mt-2.5 text-[14px] text-[var(--text-secondary)] leading-relaxed max-w-[520px]">
                {activeLesson.subtitleVi}
              </p>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['01 Hội thoại', '02 Cụm từ', '03 Trục thời gian', '04 Thực hành'].map(
                  (step, idx) => (
                    <div
                      key={step}
                      className={cn(
                        'px-2.5 py-1.5 rounded-[5px] border text-[11.5px] font-medium text-center',
                        idx === 0
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      )}
                    >
                      {step}
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-[160px] max-w-[260px]">
                <div className="flex items-center justify-between text-[11.5px] text-[var(--text-tertiary)] mb-1.5">
                  <span>Tiến độ CEFR A2–B2</span>
                  <span className="font-mono-meta font-medium text-[var(--text-secondary)]">
                    {completedUnitCount}/{ENGLISH_LESSONS.length} bài ({completedPercent}%)
                  </span>
                </div>
                <div className="h-[3px] w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                    style={{ width: `${Math.max(8, completedPercent)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link to="/exam">
                  <Button variant="secondary" size="lg">
                    <span>{ENGLISH_CHECKPOINT_EXAMS.length} Bài Thi</span>
                  </Button>
                </Link>
                <Link to={`/lessons?unit=${activeLesson.id}`}>
                  <Button variant="primary" size="lg">
                    <span>Vào Bài học</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </Button>
                </Link>
              </div>
            </div>
          </article>

          {/* Right 3 cols — English SRS Review Queue */}
          <article className="lg:col-span-3 p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  Ôn tập SRS
                </span>
                <RotateCw className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.5} />
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-editorial text-[44px] leading-none font-medium text-[var(--text-primary)]">
                  {dueCards.length}
                </span>
                <span className="text-[13.5px] text-[var(--text-secondary)]">thẻ đến hạn</span>
              </div>

              <p className="mt-2.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {dueCards.length > 0
                  ? `Ước tính ~${Math.max(2, Math.ceil(dueCards.length * 0.35))} phút. Tách biệt hoàn toàn với kho Tiếng Trung.`
                  : 'Hàng đợi Tiếng Anh hôm nay đã hoàn tất. Đọc thêm bài luận để tích lũy cụm từ mới.'}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--text-tertiary)] whitespace-nowrap">
                <span>Kho thẻ</span>
                <span className="font-mono-meta text-[var(--text-secondary)]">
                  {srsCards.length} thẻ · {masteredCount} thuộc
                </span>
              </div>
              <Link to="/review" className="block">
                <Button variant="secondary" className="w-full">
                  <span>{dueCards.length > 0 ? 'Bắt đầu ôn ngay' : 'Xem kho thẻ SRS'}</span>
                </Button>
              </Link>
            </div>
          </article>
        </section>

        {/* Guided 15-Minute Daily Experiential Flow */}
        <section
          aria-label="Phiên học dẫn dắt 15 phút hôm nay"
          className="p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/35 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.7} />
              <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                Phiên Học Dẫn Dắt Hôm Nay (~15 phút · Nghe → Đọc → Nói → Khóa SRS)
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone={streakDays > 0 ? 'success' : 'outline'}>
                <Flame className="w-3 h-3" />
                <span>Chuỗi {streakDays} ngày</span>
              </Badge>
              <Badge tone={todayActions >= DAILY_ACTION_GOAL ? 'success' : 'accent'}>
                Mục tiêu: {todayActions}/{DAILY_ACTION_GOAL} ({dailyGoalPct}%)
              </Badge>
            </div>
          </div>

          <div className="h-[4px] w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${Math.max(4, dailyGoalPct)}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/foundations?tab=roleplay"
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[7px] border border-[var(--accent-border)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Nhập vai 8 Tình huống Đời sống</span>
            </Link>
            <Link
              to="/reader?mode=video"
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video YouTube &amp; Nhúng Link</span>
            </Link>
            <button
              type="button"
              onClick={() => setQuickLookupOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Tra nhanh 8.648 từ & Phrasal Verbs (Ctrl+K)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              {
                tag: '01 · 2 PHÚT',
                title: 'Khởi động Tai & Nối âm',
                detail: `${ENGLISH_MINIMAL_PAIRS.length} Cặp âm · ${ENGLISH_CONNECTED_SPEECH.length} Connected Speech`,
                to: '/foundations',
                icon: Headphones,
              },
              {
                tag: '02 · 5 PHÚT',
                title: 'Đọc Khoa học & Đo WPM',
                detail: `Đã đọc ${readCount}/${TOTAL_ENGLISH_READINGS} bài · 10 Vạn Câu Hỏi Vì Sao`,
                to: '/reader',
                icon: BookOpen,
              },
              {
                tag: '03 · 5 PHÚT',
                title: 'Bài học & Thu âm Nói',
                detail: `${activeLesson.code} · Thu âm tự đối chiếu`,
                to: `/lessons?unit=${activeLesson.id}`,
                icon: Mic,
              },
              {
                tag: '04 · 3 PHÚT',
                title: 'Khóa Trí nhớ & Từ điển',
                detail: `${dueCards.length} thẻ đến hạn · 8.648 từ CEFR`,
                to: '/review',
                icon: RotateCw,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.tag}
                  to={item.to}
                  className="group p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[10.5px] font-semibold text-[var(--accent-primary)]">
                      {item.tag}
                    </span>
                    <Icon className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--accent-primary)] transition-colors" />
                  </div>
                  <div>
                    <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">{item.title}</div>
                    <div className="text-[11.5px] text-[var(--text-tertiary)] mt-0.5">{item.detail}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4-Pillar English Scientific Curriculum Ribbon */}
        <section aria-label="Lộ trình Tứ Trụ Tiếng Anh">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">
              Lộ trình Tứ Trụ Tiếng Anh
            </h2>
            <span className="text-[12.5px] text-[var(--text-tertiary)]">
              IPA · 500 Gốc từ · 12 Bài học · {TOTAL_ENGLISH_READINGS} Bài đọc · 3 Kỳ thi
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                step: '01 · IPA & GỐC TỪ',
                title: 'Âm vị & Hình vị',
                metric: `${ENGLISH_MINIMAL_PAIRS.length} Cặp âm · ${ENGLISH_CONNECTED_SPEECH.length} Nối âm · ${ENGLISH_ROOT_FAMILIES.length} Gốc từ`,
                to: '/foundations',
                active: true,
              },
              {
                step: '02 · GIÁO TRÌNH A2–B2',
                title: `${availableLessonsCount} Bài học Cấu trúc`,
                metric: 'Unit 01–12 · Shadowing + Thu âm',
                to: `/lessons?unit=${activeLesson.id}`,
                active: true,
              },
              {
                step: '03 · PHÒNG ĐỌC',
                title: `${TOTAL_ENGLISH_READINGS} Bài đọc Phân tầng`,
                metric: `35 Khoa học + 95 Tri thức Đa ngành · WPM`,
                to: '/reader',
                active: true,
              },
              {
                step: '04 · TỪ ĐIỂN & THI',
                title: '8.648 Từ & 3 Bài thi',
                metric: `1.658 Phrasal Verbs · 760 câu SciQ`,
                to: '/exam',
                active: true,
              },
            ].map((stage) => (
              <Link
                key={stage.step}
                to={stage.to}
                className={cn(
                  'group p-4 rounded-[8px] border transition-colors duration-150 flex flex-col justify-between min-h-[114px]',
                  stage.active
                    ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    : 'bg-[var(--bg-canvas)] border-dashed border-[var(--border-subtle)] opacity-75'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-meta text-[10.5px] font-semibold tracking-[0.07em] text-[var(--accent-primary)]">
                    {stage.step}
                  </span>
                  {stage.active && (
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--accent-primary)] transition-colors"
                      strokeWidth={1.6}
                    />
                  )}
                </div>
                <div className="mt-3">
                  <div className="text-[15px] font-semibold text-[var(--text-primary)]">{stage.title}</div>
                  <div className="text-[12px] text-[var(--text-tertiary)] mt-1">{stage.metric}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3-Cluster Structured Mastery Roadmap (Units 01-12 + 3 Checkpoints) */}
        <section aria-label="Lộ trình 3 Chặng Tiếng Anh">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">
              Lộ trình 3 Chặng (Unit 01–12)
            </h2>
            <span className="text-[12.5px] text-[var(--text-tertiary)]">
              {completedUnitCount}/{ENGLISH_LESSONS.length} bài hoàn thành
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {ENGLISH_CLUSTERS.map((cluster) => {
              const units = ENGLISH_LESSONS.filter((l) => cluster.unitOrders.includes(l.order));
              const done = units.filter((l) => completedLessons.includes(l.id)).length;
              const pct = Math.round((done / units.length) * 100);
              const resumeUnit = units.find((l) => !completedLessons.includes(l.id)) ?? units[0];
              const examScore = quizScores[cluster.examId];

              return (
                <article
                  key={cluster.examId}
                  className="p-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-meta text-[10.5px] font-semibold tracking-[0.07em] text-[var(--accent-primary)]">
                        {cluster.code.toUpperCase()} · {cluster.shortRangeLabel}
                      </span>
                      <span className="font-mono-meta text-[11px] font-medium text-[var(--text-secondary)]">
                        {done}/{units.length} bài
                      </span>
                    </div>
                    <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)] leading-snug">
                      {cluster.themeVi}
                    </h3>
                    <div className="h-[3px] w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                        style={{ width: `${Math.max(done > 0 ? 12 : 0, pct)}%` }}
                      />
                    </div>
                    <ul className="space-y-1 pt-1">
                      {units.map((u) => {
                        const isDone = completedLessons.includes(u.id);
                        return (
                          <li key={u.id}>
                            <Link
                              to={`/lessons?unit=${u.id}`}
                              className="flex items-center justify-between gap-2 text-[12px] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors py-0.5"
                            >
                              <span className="truncate">
                                U{String(u.order).padStart(2, '0')} · {u.titleVi}
                              </span>
                              {isDone && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)] shrink-0" />
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <Link
                      to={`/lessons?unit=${resumeUnit.id}`}
                      className="text-[12px] font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      {done === units.length ? 'Ôn lại chặng →' : `Học U${String(resumeUnit.order).padStart(2, '0')} →`}
                    </Link>
                    <Link
                      to={`/exam?exam=${cluster.examId}`}
                      className="text-[11.5px] font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                    >
                      {examScore !== undefined ? `Thi #${cluster.index}: ${examScore}%` : `Thi Cổng #${cluster.index}`}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Curated Editorial Reading Shelf */}
        <section aria-label="Thư viện bài luận Tiếng Anh">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">
              Phòng đọc Editorial (CEFR A2–B1+)
            </h2>
            <Link to="/reader" className="text-[13px] font-medium text-[var(--accent-primary)] hover:underline">
              Mở Phòng đọc →
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {ENGLISH_GRADED_TEXTS.map((text) => (
              <Link
                key={text.id}
                to={`/reader?text=${text.id}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-[var(--bg-canvas)] transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="font-mono-meta mt-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-[4px] bg-[var(--accent-tint)] text-[var(--accent-primary)] shrink-0">
                    {text.code}
                  </span>
                  <div className="min-w-0">
                    <div lang="en" className="text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {text.titleEn}
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {text.titleVi} · {text.wordCount} từ
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 pl-10 sm:pl-0">
                  <div className="text-right">
                    <div className="font-mono-meta text-[12px] font-medium text-[var(--semantic-success)]">
                      {text.knownCoveragePercent}% từ quen
                    </div>
                    <div className="text-[11px] text-[var(--text-tertiary)]">{text.estimatedMinutes} phút đọc</div>
                  </div>
                  <BookOpen
                    className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-primary)] transition-colors"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Quiet 12-week Oxford Slate Activity Ledger */}
        <section
          aria-label="Nhịp độ học Tiếng Anh 12 tuần"
          className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Nhịp độ Học tập Tiếng Anh (12 tuần gần nhất)
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
              <span>Ít</span>
              {LEDGER_SHADES.map((shade, idx) => (
                <span key={idx} className={cn('w-2.5 h-2.5 rounded-[2px] border', shade)} />
              ))}
              <span>Sâu</span>
            </div>
          </div>

          <div className="grid grid-cols-12 sm:grid-cols-[repeat(28,minmax(0,1fr))] gap-1.5">
            {ledgerDays.map((day) => (
              <span
                key={day.date}
                title={`${day.date}: ${day.count} hoạt động học tập`}
                className={cn('aspect-square rounded-[2px] border', LEDGER_SHADES[day.level])}
              />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
