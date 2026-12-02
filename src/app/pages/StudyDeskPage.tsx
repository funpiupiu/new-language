import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, RotateCw } from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { useAppStore } from '@core/stores/useAppStore';
import { isCardDue } from '@core/srs/engine';
import { CHINESE_LESSONS } from '@langs/chinese/data/lessons';
import { CHINESE_GRADED_TEXTS } from '@langs/chinese/data/readings';
import { CHINESE_VOCAB_MAP } from '@langs/chinese/data/vocab';
import { MizigeBox } from '@langs/chinese/components/MizigeBox';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { EnglishStudyDesk } from '@langs/english/views/EnglishStudyDesk';
import { cn } from '@shared/cn';

// 12-week quiet monochromatic discipline ledger (calm scholarly cadence)
const ACTIVITY_LEDGER = [
  0, 1, 2, 1, 0, 2, 3, 2, 1, 0, 2, 2,
  1, 2, 3, 2, 1, 1, 0, 2, 3, 2, 2, 1,
  0, 1, 1, 2, 3, 2, 1, 2, 0, 1, 2, 3,
  2, 3, 2, 1, 2, 2, 3, 1, 2, 3, 3, 2,
  1, 0, 2, 2, 3, 2, 1, 2, 2, 1, 2, 3,
  2, 1, 2, 3, 2, 2, 3, 2, 1, 2, 3, 3,
  1, 2, 2, 1, 0, 2, 2, 3, 2, 2, 3, 2,
];

const LEDGER_SHADES = [
  'bg-[var(--bg-subtle)] border-[var(--border-subtle)]',
  'bg-[var(--accent-tint)] border-[var(--accent-border)]',
  'bg-[var(--accent-primary)]/45 border-transparent',
  'bg-[var(--accent-primary)] border-transparent',
];

export function StudyDeskPage() {
  const activeLang = useAppStore((s) => s.data.activeLang);
  if (activeLang === 'en') {
    return <EnglishStudyDesk />;
  }
  return <ChineseStudyDesk />;
}

function ChineseStudyDesk() {
  const srsCards = useAppStore((s) => s.data.srsByLang.zh);
  const completedLessons = useAppStore((s) => s.data.completedLessonsByLang.zh);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  const dueCards = srsCards.filter((card) => isCardDue(card));
  const masteredCount = srsCards.filter((card) => card.state === 'mastered').length;
  const wordOfDay = CHINESE_VOCAB_MAP.zh_jing;

  const activeLesson =
    CHINESE_LESSONS.find((l) => l.status === 'available' && !completedLessons.includes(l.id)) ??
    CHINESE_LESSONS[0];

  const availableLessonsCount = CHINESE_LESSONS.filter((l) => l.status === 'available').length;
  const completedPercent = Math.round((completedLessons.length / CHINESE_LESSONS.length) * 100);

  return (
    <AppShell breadcrumb="Bàn học">
      <div className="mx-auto max-w-[920px] px-5 py-8 md:px-10 md:py-11 space-y-10">
        {/* Editorial Header + Word of the Day */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[var(--border-subtle)]">
          <div className="max-w-[520px]">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--accent-primary)]">
                Tiếng Trung · HSK 1
              </span>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="text-[12px] text-[var(--text-tertiary)]">
                Bản mẫu UI/UX · Phase 1A
              </span>
            </div>
            <h1 className="font-editorial text-[32px] md:text-[36px] font-medium leading-[1.2] text-[var(--text-primary)]">
              Bàn học tĩnh tại cho tư duy ngôn ngữ mạch lạc.
            </h1>
            <p className="mt-2.5 text-[14.5px] text-[var(--text-secondary)] leading-relaxed">
              Học chữ Hán theo logic bộ thủ và cầu nối Hán-Việt, luyện đọc vừa sức không lệ thuộc Pinyin, và ôn tập chủ động theo chu kỳ trí nhớ.
            </p>
          </div>

          {/* Word of the Day — Clickable to open Inspector */}
          <div className="flex items-center gap-3.5 p-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0">
            <button
              type="button"
              onClick={() => inspectVocab(wordOfDay.id)}
              title="Bấm để xem giải phẫu chữ Hán này"
              className="cursor-pointer rounded-[6px] focus-visible:outline-none"
            >
              <MizigeBox glyph={wordOfDay.hanzi} size="sm" strokeCount={14} />
            </button>
            <div className="min-w-[126px]">
              <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                Chữ trong ngày
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="font-pinyin text-[14px] font-semibold text-[var(--text-primary)]">
                  {wordOfDay.pinyin}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--accent-primary)]">
                  {wordOfDay.sinoVietnamese}
                </span>
              </div>
              <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">Yên tĩnh, điềm tĩnh</p>
              <div className="mt-2 flex items-center gap-2">
                <AudioTrigger text={wordOfDay.hanzi} compact />
                <button
                  type="button"
                  onClick={() => inspectVocab(wordOfDay.id)}
                  className="text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] cursor-pointer transition-colors"
                >
                  Giải phẫu →
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Focus Row (7:3 Architectural Split) */}
        <section aria-label="Tiêu điểm hôm nay" className="grid grid-cols-1 lg:grid-cols-10 gap-4">
          {/* Left 7 cols — Primary Study Continuation */}
          <article className="lg:col-span-7 p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <Badge tone="accent">{activeLesson.code}</Badge>
                <span className="font-mono-meta text-[12px] text-[var(--text-tertiary)]">
                  ~{activeLesson.estimatedMinutes} phút · 4 bước
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="font-editorial text-[24px] font-medium text-[var(--text-primary)] leading-snug">
                  {activeLesson.titleVi}
                </h2>
                <span lang="zh-Hans" className="font-hanzi text-[20px] text-[var(--text-tertiary)]">
                  {activeLesson.titleHanzi}
                </span>
              </div>

              <p className="mt-2 text-[14px] text-[var(--text-secondary)] leading-relaxed max-w-[500px]">
                {activeLesson.subtitleVi}
              </p>

              {/* 4-Step Logical Pathway Micro-Strip */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['01 Hội thoại', '02 Từ vựng', '03 Ngữ pháp', '04 Thực hành'].map(
                  (step, idx) => (
                    <div
                      key={step}
                      className={cn(
                        'px-2.5 py-1.5 rounded-[5px] border text-[11.5px] font-medium truncate',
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
                  <span>Tiến độ HSK 1</span>
                  <span className="font-mono-meta font-medium text-[var(--text-secondary)]">
                    {completedLessons.length}/{CHINESE_LESSONS.length} bài ({completedPercent}%)
                  </span>
                </div>
                <div className="h-[3px] w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                    style={{ width: `${Math.max(8, completedPercent)}%` }}
                  />
                </div>
              </div>

              <Link to={`/lessons?unit=${activeLesson.id}`}>
                <Button variant="primary" size="lg">
                  <span>Vào Bài học</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Button>
              </Link>
            </div>
          </article>

          {/* Right 3 cols — SRS Review Queue */}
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
                  ? `Ước tính ~${Math.max(2, Math.ceil(dueCards.length * 0.35))} phút. Thuật toán SM-2+ tự giãn lịch theo trí nhớ.`
                  : 'Hàng đợi hôm nay đã hoàn tất. Bạn có thể đọc thêm bài mới để tích lũy từ.'}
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

        {/* 4-Stage Scientific Curriculum Ribbon */}
        <section aria-label="Bản đồ chương trình Tiếng Trung">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">
              Lộ trình Tứ Trụ Khoa học
            </h2>
            <span className="text-[12.5px] text-[var(--text-tertiary)]">
              Cấu trúc chuẩn hóa · Học tầng dưới chắc trước khi lên tầng trên
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                step: '01 · NỀN TẢNG',
                title: 'Âm & Bộ thủ',
                metric: '4 Thanh điệu · 8 Bộ thủ mẫu',
                to: '/foundations',
                active: true,
              },
              {
                step: '02 · HSK 1',
                title: 'Bài học Mạch lạc',
                metric: `${availableLessonsCount} bài mẫu sẵn sàng · 4 bước`,
                to: '/lessons',
                active: true,
              },
              {
                step: '03 · ĐỌC HIỂU i+1',
                title: 'Phòng đọc Phân tầng',
                metric: `${CHINESE_GRADED_TEXTS.length} bài đọc · Inspector 1 chạm`,
                to: '/reader',
                active: true,
              },
              {
                step: '04 · HSK 2–3',
                title: 'Mở rộng Giai đoạn 1B',
                metric: '150–300 từ · Bảng Pinyin 21×36',
                to: '/lessons',
                active: false,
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

        {/* Curated Graded Reading Shelf */}
        <section aria-label="Thư viện đọc nhanh">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">
              Phòng đọc Phân tầng (Input i+1)
            </h2>
            <Link
              to="/reader"
              className="text-[13px] font-medium text-[var(--accent-primary)] hover:underline"
            >
              Mở Phòng đọc →
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {CHINESE_GRADED_TEXTS.map((text) => (
              <Link
                key={text.id}
                to={`/reader?text=${text.id}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-[var(--bg-canvas)] transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="font-mono-meta mt-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-[4px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] shrink-0">
                    {text.code}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                        {text.titleVi}
                      </span>
                      <span lang="zh-Hans" className="font-hanzi text-[16px] text-[var(--text-tertiary)]">
                        {text.titleHanzi}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {text.topic} · {text.recommendedAfter} · {text.characterCount} chữ Hán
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

        {/* Quiet Activity Ledger (12-week Monochromatic Cinnabar Discipline) */}
        <section
          aria-label="Nhịp độ học tập 12 tuần"
          className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Nhịp độ Học tập (12 tuần gần nhất)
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
            {ACTIVITY_LEDGER.map((level, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className={cn('aspect-square rounded-[2px] border', LEDGER_SHADES[level])}
              />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
