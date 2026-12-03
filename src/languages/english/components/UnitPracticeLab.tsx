import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  Lightbulb,
  Mic,
  Puzzle,
  RotateCcw,
  SearchCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { EnglishAccent } from '@core/domain/types';
import type { EnglishLectureDepth } from '@langs/english/data/lessonLectures';
import type { SentenceBuilderItem } from '@langs/english/data/sentenceBuilders';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { VoiceRecorder } from '@ds/patterns/VoiceRecorder';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

export interface UnitDrillLabProps {
  lecture: EnglishLectureDepth;
  accent: EnglishAccent;
  clozePicked: Record<string, string>;
  onPickCloze: (itemId: string, option: string) => void;
  onResetCloze: () => void;
  errorPicked: Record<string, number>;
  onPickError: (itemId: string, segmentIndex: number) => void;
  onResetError: () => void;
}

export function UnitDrillLab({
  lecture,
  accent,
  clozePicked,
  onPickCloze,
  onResetCloze,
  errorPicked,
  onPickError,
  onResetError,
}: UnitDrillLabProps) {
  const lab = lecture.practiceLab;
  const listeningItems = lab?.listeningCloze ?? [];
  const errorItems = lab?.errorSpotting ?? [];

  if (listeningItems.length === 0 && errorItems.length === 0) {
    return null;
  }

  const listeningDone = listeningItems.filter((item) => clozePicked[item.id] !== undefined).length;
  const listeningCorrect = listeningItems.filter((item) => clozePicked[item.id] === item.answer).length;
  const errorSolved = errorItems.filter((item) => errorPicked[item.id] === item.errorIndex).length;

  return (
    <div className="space-y-5">
      {/* PART 1 — Listening Cloze / Dictation Drill */}
      {listeningItems.length > 0 && (
        <section
          aria-label="Bài tập Nghe hiểu và Điền cụm từ"
          className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Headphones className="w-4 h-4 text-[var(--accent-primary)] shrink-0" strokeWidth={1.7} />
              <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                Phần 1 · Nghe hiểu & Chép cụm từ ({listeningCorrect}/{listeningItems.length})
              </h3>
            </div>
            {listeningDone > 0 && (
              <Button variant="ghost" size="sm" onClick={onResetCloze}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại</span>
              </Button>
            )}
          </div>
          <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
            Bấm <strong>Nghe câu</strong> trước rồi chọn đúng cụm từ/thì bạn nghe được trong chỗ trống.
          </p>

          <div className="space-y-3.5">
            {listeningItems.map((item, idx) => {
              const picked = clozePicked[item.id];
              const isAnswered = picked !== undefined;
              const isCorrect = picked === item.answer;

              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                      NGHE 0{idx + 1}
                    </span>
                    <AudioTrigger text={item.audioTextEn} locale={accent} label="Nghe câu" />
                  </div>

                  <p lang="en" className="font-editorial text-[16px] sm:text-[17px] text-[var(--text-primary)] leading-relaxed break-words">
                    {item.promptBefore}{' '}
                    <span
                      className={cn(
                        'inline-block px-2 py-0.5 mx-0.5 rounded-[5px] border font-sans text-[13.5px] font-semibold align-baseline',
                        !isAnswered
                          ? 'border-dashed border-[var(--accent-border)] bg-[var(--accent-tint)]/50 text-[var(--accent-primary)]'
                          : isCorrect
                            ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-tint)] text-[var(--semantic-success)]'
                            : 'border-[var(--semantic-danger)] bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)]'
                      )}
                    >
                      {isAnswered ? picked : '________'}
                    </span>{' '}
                    {item.promptAfter}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.options.map((opt) => {
                      const selectedThis = picked === opt;
                      const isRightOpt = opt === item.answer;
                      let optStyle =
                        'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';
                      if (isAnswered && isRightOpt) {
                        optStyle =
                          'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium';
                      } else if (isAnswered && selectedThis && !isRightOpt) {
                        optStyle =
                          'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)]';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => onPickCloze(item.id, opt)}
                          className={cn(
                            'min-h-[42px] px-3 py-2 rounded-[7px] border text-left text-[13.5px] transition-colors',
                            !isAnswered && 'cursor-pointer',
                            optStyle
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-1 text-[12.5px] leading-relaxed">
                      <div
                        className={cn(
                          'flex items-center gap-1.5 font-semibold',
                          isCorrect ? 'text-[var(--semantic-success)]' : 'text-[var(--semantic-danger)]'
                        )}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Chính xác! Đáp án: &ldquo;{item.answer}&rdquo;</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Chưa chuẩn — Đáp án đúng là: &ldquo;{item.answer}&rdquo;</span>
                          </>
                        )}
                      </div>
                      <p className="text-[var(--text-secondary)]">{item.explanationVi}</p>
                      <p className="text-[var(--text-tertiary)] italic">Dịch: {item.translationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PART 2 — Error Spotting & Repair Clinic */}
      {errorItems.length > 0 && (
        <section
          aria-label="Bài tập Soi lỗi và Sửa câu"
          className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <SearchCheck className="w-4 h-4 text-[var(--accent-primary)] shrink-0" strokeWidth={1.7} />
              <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                Phần 2 · Soi lỗi Người Việt & Sửa câu ({errorSolved}/{errorItems.length})
              </h3>
            </div>
            {Object.keys(errorPicked).length > 0 && (
              <Button variant="ghost" size="sm" onClick={onResetError}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại</span>
              </Button>
            )}
          </div>
          <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
            Mỗi câu dưới đây chứa 1 lỗi sai điển hình. Chạm vào <strong>đoạn bị sai</strong> để sửa thành câu chuẩn bản xứ.
          </p>

          <div className="space-y-3.5">
            {errorItems.map((item, idx) => {
              const pickedIdx = errorPicked[item.id];
              const isSolved = pickedIdx === item.errorIndex;
              const isWrongAttempt = pickedIdx !== undefined && pickedIdx !== item.errorIndex;

              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3"
                >
                  <div className="space-y-1">
                    <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                      SOI LỖI 0{idx + 1}
                    </span>
                    <p className="text-[13px] text-[var(--text-secondary)]">{item.instructionVi}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {item.segments.map((seg, sIdx) => {
                      const isThisPicked = pickedIdx === sIdx;
                      const isErrorSeg = sIdx === item.errorIndex;
                      let segStyle =
                        'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]';

                      if (isSolved && isErrorSeg) {
                        segStyle =
                          'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)] line-through';
                      } else if (isWrongAttempt && isThisPicked) {
                        segStyle =
                          'bg-[var(--semantic-warning-tint)] border-[var(--semantic-warning)] text-[var(--semantic-warning)]';
                      }

                      return (
                        <button
                          key={`${item.id}-${sIdx}`}
                          type="button"
                          disabled={isSolved}
                          onClick={() => onPickError(item.id, sIdx)}
                          lang="en"
                          className={cn(
                            'min-h-[40px] px-3 py-1.5 rounded-[7px] border text-[14px] font-medium transition-colors',
                            !isSolved && 'cursor-pointer',
                            segStyle
                          )}
                        >
                          {seg}
                        </button>
                      );
                    })}
                  </div>

                  {isWrongAttempt && (
                    <p className="text-[12.5px] text-[var(--semantic-warning)]">
                      Cụm &ldquo;{item.segments[pickedIdx]}&rdquo; đã đúng ngữ pháp rồi — hãy thử chọn cụm khác trong câu!
                    </p>
                  )}

                  {isSolved && (
                    <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[12px] font-semibold text-[var(--semantic-success)] flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Bắt trúng lỗi! Đổi thành: &ldquo;{item.correctionEn}&rdquo;</span>
                          </div>
                          <div lang="en" className="text-[14px] font-semibold text-[var(--text-primary)]">
                            ✓ {item.fixedSentenceEn}
                          </div>
                        </div>
                        <AudioTrigger text={item.fixedSentenceEn} locale={accent} compact />
                      </div>
                      <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                        {item.explanationVi}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export interface UnitSpeakingLabProps {
  lecture: EnglishLectureDepth;
  accent: EnglishAccent;
  sectionPrefix?: string;
  checkedPhrases: Record<string, boolean>;
  onTogglePhrase: (phrase: string) => void;
  showModelAnswer: boolean;
  onToggleModelAnswer: () => void;
}

export function UnitSpeakingLab({
  lecture,
  accent,
  sectionPrefix,
  checkedPhrases,
  onTogglePhrase,
  showModelAnswer,
  onToggleModelAnswer,
}: UnitSpeakingLabProps) {
  const lab = lecture.practiceLab;
  const usedPhraseCount = lecture.speakingChallenge.targetPhrases.filter(
    (p) => checkedPhrases[p]
  ).length;

  return (
    <section
      aria-label="Phòng luyện nói ứng dụng"
      className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/35 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[14px] sm:text-[14.5px] font-semibold text-[var(--text-primary)]">
          <Mic className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          <span>
            {sectionPrefix ? `${sectionPrefix} · ` : ''}
            Thử Thách Nói Ứng Dụng ({lecture.speakingChallenge.durationSec}s)
          </span>
        </div>
        <Badge tone={usedPhraseCount === lecture.speakingChallenge.targetPhrases.length ? 'success' : 'accent'}>
          Đã dùng {usedPhraseCount}/{lecture.speakingChallenge.targetPhrases.length} cụm
        </Badge>
      </div>

      <p className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
        {lecture.speakingChallenge.promptVi}
      </p>

      {lab?.speakingGuide && (
        <ol className="space-y-1.5 p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
          {lab.speakingGuide.stepsVi.map((s, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)] mt-0.5 shrink-0">
                0{i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="space-y-2">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)] block">
          Checklist cụm từ mục tiêu (chạm để đánh dấu khi bạn nói xong):
        </span>
        <div className="flex flex-wrap gap-2">
          {lecture.speakingChallenge.targetPhrases.map((phrase) => {
            const checked = Boolean(checkedPhrases[phrase]);
            return (
              <button
                key={phrase}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onTogglePhrase(phrase)}
                className={cn(
                  'min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] border text-[12.5px] font-medium transition-colors cursor-pointer',
                  checked
                    ? 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                )}
              >
                <CheckCircle2 className={cn('w-3.5 h-3.5', checked ? 'opacity-100' : 'opacity-30')} />
                <span lang="en">{phrase}</span>
              </button>
            );
          })}
        </div>
      </div>

      <VoiceRecorder
        label="Thu âm bài nói ứng dụng của bạn"
        locale={accent}
        targetPhrases={lecture.speakingChallenge.targetPhrases}
        onPhraseMatched={(phrase) => {
          if (!checkedPhrases[phrase]) {
            onTogglePhrase(phrase);
          }
        }}
      />

      {lab?.speakingGuide && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onToggleModelAnswer}
            className="min-h-[36px] inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showModelAnswer ? 'Ẩn bài nói mẫu Band B1+/B2' : 'Xem & Nghe bài nói mẫu Band B1+/B2'}</span>
            {showModelAnswer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showModelAnswer && (
            <div className="mt-2.5 p-3.5 sm:p-4 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                  BÀI NÓI MẪU THAM KHẢO
                </span>
                <AudioTrigger text={lab.speakingGuide.modelAnswerEn} locale={accent} label="Nghe mẫu" />
              </div>
              <p lang="en" className="font-editorial text-[15px] text-[var(--text-primary)] leading-relaxed">
                {lab.speakingGuide.modelAnswerEn}
              </p>
              <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                {lab.speakingGuide.modelAnswerVi}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export interface UnitSentenceBuilderLabProps {
  items: SentenceBuilderItem[];
  accent: EnglishAccent;
  pickedByItem: Record<string, number[]>;
  checkedByItem: Record<string, 'correct' | 'wrong' | undefined>;
  onAddChunk: (itemId: string, shuffledIndex: number) => void;
  onRemoveChunk: (itemId: string, positionIndex: number) => void;
  onCheckItem: (item: SentenceBuilderItem) => void;
  onRevealItem: (item: SentenceBuilderItem) => void;
  onResetItem: (itemId: string) => void;
}

export function UnitSentenceBuilderLab({
  items,
  accent,
  pickedByItem,
  checkedByItem,
  onAddChunk,
  onRemoveChunk,
  onCheckItem,
  onRevealItem,
  onResetItem,
}: UnitSentenceBuilderLabProps) {
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});

  if (items.length === 0) return null;

  const solvedCount = items.filter((it) => checkedByItem[it.id] === 'correct').length;

  return (
    <section
      aria-label="Thực hành Xây câu từ Khung mẫu"
      className="p-4 sm:p-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Puzzle className="w-4 h-4 text-[var(--accent-primary)] shrink-0" strokeWidth={1.7} />
          <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
            Thực hành Ghép Câu Chuẩn Bản Xứ ({solvedCount}/{items.length})
          </h3>
        </div>
        <Badge tone={solvedCount === items.length ? 'success' : 'accent'}>
          Active Production
        </Badge>
      </div>
      <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
        Chạm lần lượt các mảnh cụm từ bên dưới để lắp thành câu Tiếng Anh tự nhiên khớp nghĩa Tiếng Việt. Chạm vào mảnh đã đặt để gỡ ra.
      </p>

      <div className="space-y-4">
        {items.map((item, idx) => {
          const picked = pickedByItem[item.id] ?? [];
          const status = checkedByItem[item.id];
          const isCorrect = status === 'correct';
          const isWrong = status === 'wrong';
          const isComplete = picked.length === item.shuffledChunks.length;
          const assembledSentence = item.chunks.join(' ');
          const matchedPositions = picked.reduce(
            (acc, sIdx, pos) => acc + (item.shuffledChunks[sIdx] === item.chunks[pos] ? 1 : 0),
            0
          );

          return (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-meta text-[11px] font-semibold text-[var(--accent-primary)]">
                  GHÉP CÂU 0{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHintsOpen((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className="min-h-[30px] inline-flex items-center gap-1 px-2 py-1 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <Lightbulb className="w-3 h-3 text-[var(--accent-primary)]" />
                    <span>{hintsOpen[item.id] ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
                  </button>
                  {picked.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onResetItem(item.id)}
                      className="min-h-[30px] inline-flex items-center gap-1 px-2 py-1 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Xếp lại</span>
                    </button>
                  )}
                </div>
              </div>

              <p className="text-[13.5px] font-medium text-[var(--text-primary)] leading-snug">
                &ldquo;{item.promptVi}&rdquo;
              </p>

              {hintsOpen[item.id] && (
                <div className="p-2.5 rounded-[6px] bg-[var(--accent-tint)]/45 border border-[var(--accent-border)] text-[12px] text-[var(--text-secondary)] leading-relaxed">
                  <strong className="text-[var(--accent-primary)]">Gợi ý cấu trúc:</strong> {item.hintVi}
                </div>
              )}

              {/* Assembled Answer Zone */}
              <div
                aria-label={`Khung lắp câu ${idx + 1}`}
                className={cn(
                  'min-h-[54px] p-2.5 rounded-[8px] border-2 border-dashed flex flex-wrap items-center gap-1.5 transition-colors',
                  isCorrect
                    ? 'border-[var(--semantic-success)] bg-[var(--semantic-success-tint)]/60'
                    : isWrong
                      ? 'border-[var(--semantic-warning)] bg-[var(--semantic-warning-tint)]/45'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                )}
              >
                {picked.length === 0 ? (
                  <span className="text-[12.5px] text-[var(--text-tertiary)] px-1">
                    Chạm các cụm từ bên dưới theo đúng trật tự câu Tiếng Anh...
                  </span>
                ) : (
                  picked.map((shuffledIdx, pos) => (
                    <button
                      key={`placed-${item.id}-${pos}-${shuffledIdx}`}
                      type="button"
                      disabled={isCorrect}
                      onClick={() => onRemoveChunk(item.id, pos)}
                      lang="en"
                      className={cn(
                        'min-h-[34px] px-2.5 py-1 rounded-[6px] border text-[13px] font-medium transition-colors',
                        isCorrect
                          ? 'bg-[var(--bg-surface)] border-[var(--semantic-success)] text-[var(--semantic-success)]'
                          : 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-primary)] hover:opacity-80 cursor-pointer'
                      )}
                    >
                      {item.shuffledChunks[shuffledIdx]}
                    </button>
                  ))
                )}
              </div>

              {/* Remaining Chunk Bank */}
              {!isCorrect && (
                <div className="flex flex-wrap gap-1.5">
                  {item.shuffledChunks.map((chunk, sIdx) => {
                    const isUsed = picked.includes(sIdx);
                    return (
                      <button
                        key={`bank-${item.id}-${sIdx}`}
                        type="button"
                        disabled={isUsed}
                        onClick={() => onAddChunk(item.id, sIdx)}
                        lang="en"
                        className={cn(
                          'min-h-[38px] px-3 py-1.5 rounded-[7px] border text-[13px] font-medium transition-colors',
                          isUsed
                            ? 'bg-[var(--bg-subtle)] border-dashed border-[var(--border-subtle)] text-[var(--text-tertiary)] opacity-45 cursor-not-allowed'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer'
                        )}
                      >
                        {chunk}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Action Row */}
              {!isCorrect && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="text-[12px] text-[var(--text-tertiary)]">
                    Đã ghép {picked.length}/{item.shuffledChunks.length} cụm
                  </div>
                  <div className="flex items-center gap-2">
                    {isWrong && (
                      <Button variant="ghost" size="sm" onClick={() => onRevealItem(item)}>
                        Xem đáp án chuẩn
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!isComplete}
                      onClick={() => onCheckItem(item)}
                    >
                      Kiểm tra câu
                    </Button>
                  </div>
                </div>
              )}

              {isWrong && (
                <p className="text-[12.5px] text-[var(--semantic-warning)] leading-relaxed">
                  Chưa đúng trật tự hoàn toàn (đúng {matchedPositions}/{item.chunks.length} vị trí). Chạm vào cụm chưa hợp lý trong khung trên để gỡ ra rồi xếp lại!
                </p>
              )}

              {isCorrect && (
                <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[12px] font-semibold text-[var(--semantic-success)] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Chuẩn xác! Nghe lại và đọc nhẩm theo nhịp câu:</span>
                      </div>
                      <div lang="en" className="font-editorial text-[15px] text-[var(--text-primary)] leading-relaxed">
                        {assembledSentence}
                      </div>
                    </div>
                    <AudioTrigger text={assembledSentence} locale={accent} compact />
                  </div>
                  <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                    {item.explanationVi}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
