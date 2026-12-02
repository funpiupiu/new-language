import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Info,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { CHINESE_LESSONS } from '@langs/chinese/data/lessons';
import { CHINESE_VOCAB_MAP } from '@langs/chinese/data/vocab';
import { HanziToken } from '@langs/chinese/components/HanziToken';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { EnglishLessonStudio } from '@langs/english/views/EnglishLessonStudio';
import { cn } from '@shared/cn';

const STEPS = [
  { id: 0, code: '01', label: 'Hội thoại' },
  { id: 1, code: '02', label: 'Từ vựng' },
  { id: 2, code: '03', label: 'Ngữ pháp' },
  { id: 3, code: '04', label: 'Thực hành' },
] as const;

export function LessonStudioPage() {
  const activeLang = useAppStore((s) => s.data.activeLang);
  if (activeLang === 'en') {
    return <EnglishLessonStudio />;
  }
  return <ChineseLessonStudio />;
}

function ChineseLessonStudio() {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefs = useAppStore((s) => s.data.prefsByLang.zh);
  const inspectedVocabId = useAppStore((s) => s.inspectedVocabId);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const srsCards = useAppStore((s) => s.data.srsByLang.zh);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const completedLessons = useAppStore((s) => s.data.completedLessonsByLang.zh);
  const markLessonCompleted = useAppStore((s) => s.markLessonCompleted);

  const unitParam = searchParams.get('unit') ?? CHINESE_LESSONS[0].id;
  const activeLesson = useMemo(() => {
    const found = CHINESE_LESSONS.find((l) => l.id === unitParam && l.status === 'available');
    return found ?? CHINESE_LESSONS[0];
  }, [unitParam]);

  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setStep(0);
    setAnswers({});
    setSubmitted(false);
  }, [activeLesson.id]);

  const lessonVocab = useMemo(
    () => activeLesson.vocabIds.map((id) => CHINESE_VOCAB_MAP[id]).filter(Boolean),
    [activeLesson]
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
      <div className="mx-auto max-w-[820px] px-5 py-7 md:px-10 md:py-9 space-y-7">
        {/* Curriculum Unit Strip */}
        <nav aria-label="Chọn bài học HSK 1" className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {CHINESE_LESSONS.map((lesson) => {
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
                  'p-3 rounded-[8px] border text-left transition-colors',
                  isUpcoming
                    ? 'bg-[var(--bg-canvas)] border-dashed border-[var(--border-subtle)] opacity-60 cursor-not-allowed'
                    : isActive
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] cursor-pointer'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer'
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-mono-meta text-[10.5px] font-semibold text-[var(--accent-primary)]">
                    BÀI 0{lesson.order}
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
                <div className="text-[11px] text-[var(--text-tertiary)] truncate">
                  {isUpcoming ? 'Nạp ở Phase 1B' : `~${lesson.estimatedMinutes} phút`}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Lesson Header */}
        <header className="pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <Badge tone="accent">{activeLesson.code}</Badge>
            {completedLessons.includes(activeLesson.id) && (
              <Badge tone="success">Đã hoàn thành</Badge>
            )}
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-editorial text-[28px] md:text-[32px] font-medium text-[var(--text-primary)] leading-tight">
              {activeLesson.titleVi}
            </h1>
            <span lang="zh-Hans" className="font-hanzi text-[22px] text-[var(--text-tertiary)]">
              {activeLesson.titleHanzi}
            </span>
          </div>
          <p className="mt-2 text-[14px] text-[var(--text-secondary)] leading-relaxed">
            {activeLesson.subtitleVi}
          </p>

          {/* 4-Step Logical Stepper */}
          <div
            role="tablist"
            aria-label="4 bước bài học"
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

        {/* STEP 1 — Print-Script Editorial Dialogue */}
        {step === 0 && (
          <section className="editorial-card-fade space-y-5">
            {activeLesson.toneRuleNote && (
              <div className="flex items-start gap-2.5 p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                <Info className="w-4 h-4 mt-0.5 text-[var(--accent-primary)] shrink-0" strokeWidth={1.6} />
                <span>{activeLesson.toneRuleNote}</span>
              </div>
            )}

            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {activeLesson.dialogue.map((line, idx) => (
                <div
                  key={`${line.speaker}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-[120px_1fr_auto] gap-3 sm:gap-5 px-5 py-5 items-start"
                >
                  <div className="pt-1 sm:pt-4">
                    <div className="font-mono-meta text-[11px] font-semibold tracking-[0.07em] text-[var(--accent-primary)]">
                      {line.speaker}
                    </div>
                    <div className="text-[11px] text-[var(--text-tertiary)]">{line.speakerRole}</div>
                  </div>

                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-end gap-y-3 gap-x-1">
                      {line.tokens.map((token, tIdx) => (
                        <HanziToken
                          key={`${idx}-${tIdx}-${token.surface}`}
                          token={token}
                          showPinyin={prefs.showPinyin}
                          showToneColors={prefs.showToneColors}
                          fontScale="md"
                          fontMode={prefs.hanziFontMode}
                          selected={Boolean(token.vocabId && inspectedVocabId === token.vocabId)}
                          onInspect={(vocabId) => inspectVocab(vocabId)}
                        />
                      ))}
                    </div>
                    {prefs.showTranslation && (
                      <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                        {line.translationVi}
                      </p>
                    )}
                  </div>

                  <div className="sm:pt-3">
                    <AudioTrigger text={line.fullText} compact />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[12.5px] text-[var(--text-tertiary)]">
                Bấm vào bất kỳ từ nào để mở Giải phẫu Bộ thủ & Hán-Việt.
              </span>
              <Button variant="primary" onClick={() => setStep(1)}>
                <span>Sang Từ vựng & Hán-Việt</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 2 — Vocabulary & Sino-Vietnamese Bridge Table */}
        {step === 1 && (
          <section className="editorial-card-fade space-y-5">
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)]">
                    <th className="py-3 px-4">Chữ Hán</th>
                    <th className="py-3 px-4">Pinyin</th>
                    <th className="py-3 px-4">Âm Hán-Việt</th>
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
                          <span lang="zh-Hans" className="font-hanzi text-[22px] text-[var(--text-primary)]">
                            {Array.from(item.hanzi).map((ch, idx) => (
                              <span
                                key={`${ch}-${idx}`}
                                className={cn(
                                  prefs.showToneColors && item.tones[idx]
                                    ? `tone-${item.tones[idx]}`
                                    : undefined
                                )}
                              >
                                {ch}
                              </span>
                            ))}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-pinyin text-[13.5px] text-[var(--text-secondary)]">
                          {item.pinyin}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[var(--accent-primary)]">
                            {item.sinoVietnamese}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--text-primary)]">
                          {item.meaningVi}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <AudioTrigger text={item.hanzi} compact />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                saveVocabToSrs(item.id, 'zh');
                              }}
                              aria-label={isSaved ? 'Đã lưu SRS' : `Lưu ${item.hanzi} vào SRS`}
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

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(0)}>
                ← Quay lại Hội thoại
              </Button>
              <Button variant="primary" onClick={() => setStep(2)}>
                <span>Sang Ngữ pháp khối</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 3 — Structural Formula Grammar & Contrastive Vietnamese Notes */}
        {step === 2 && (
          <section className="editorial-card-fade space-y-5">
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

                {/* Structural Formula Blocks */}
                <div className="p-4 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
                  {pattern.formulaBlocks.map((block, bIdx) => (
                    <div key={`${block.label}-${bIdx}`} className="flex items-center gap-2">
                      <span
                        className={cn(
                          'px-3 py-1.5 rounded-[6px] border text-[13.5px] font-medium',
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

                {/* Contrastive Vietnamese Callout */}
                <div className="p-3.5 rounded-[7px] bg-[var(--bg-canvas)] border-l-2 border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)] block mb-1">
                    Đối chiếu tư duy Tiếng Việt
                  </span>
                  {pattern.contrastiveNoteVi}
                </div>

                {/* Clickable Examples */}
                <div className="pt-2 space-y-3">
                  {pattern.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="flex items-start justify-between gap-3 p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-end gap-x-1 gap-y-2">
                          {ex.tokens.map((tok, tIdx) => (
                            <HanziToken
                              key={tIdx}
                              token={tok}
                              showPinyin={prefs.showPinyin}
                              showToneColors={prefs.showToneColors}
                              fontScale="sm"
                              fontMode={prefs.hanziFontMode}
                              selected={Boolean(tok.vocabId && inspectedVocabId === tok.vocabId)}
                              onInspect={(vocabId) => inspectVocab(vocabId)}
                            />
                          ))}
                        </div>
                        <p className="text-[13px] text-[var(--text-secondary)]">{ex.translationVi}</p>
                      </div>
                      <AudioTrigger text={ex.hanzi} compact />
                    </div>
                  ))}
                </div>
              </article>
            ))}

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(1)}>
                ← Quay lại Từ vựng
              </Button>
              <Button variant="primary" onClick={() => setStep(3)}>
                <span>Làm Thực hành nhanh</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Button>
            </div>
          </section>
        )}

        {/* STEP 4 — Active Recall Micro-Drill (4 Questions) */}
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
                      ? 'Đạt tiêu chuẩn hoàn thành bài học (≥ 80%). Tiến độ đã được lưu tự động.'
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
                      {q.stimulusHanzi && (
                        <div className="px-3 py-1.5 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center shrink-0">
                          <span lang="zh-Hans" className="font-hanzi text-[24px] text-[var(--text-primary)] block leading-tight">
                            {q.stimulusHanzi}
                          </span>
                          {q.stimulusPinyin && (
                            <span className="font-pinyin text-[11px] text-[var(--text-tertiary)]">
                              {q.stimulusPinyin}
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

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(2)}>
                ← Quay lại Ngữ pháp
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
