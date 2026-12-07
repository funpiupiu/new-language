import { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  FolderPlus,
  Loader2,
  Mic,
  MicOff,
  PenLine,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import type { EnglishVocabEntry } from '@core/domain/types';
import { DEFAULT_CUSTOM_DECKS_EN, useAppStore } from '@core/stores/useAppStore';
import {
  evaluateDictionarySentence,
  type DictionarySentenceFeedback,
} from '@core/ai/geminiService';
import { StressPatternBar } from '@langs/english/components/MorphemeBox';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface DictionaryActivePracticeModalProps {
  entry: EnglishVocabEntry | null;
  onClose: () => void;
}

export function DictionaryActivePracticeModal({
  entry,
  onClose,
}: DictionaryActivePracticeModalProps) {
  const accent = useAppStore((s) => s.data.prefsByLang.en.englishAccent ?? 'en-US');
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const customDecks = useAppStore((s) => s.data.customDecksEn ?? DEFAULT_CUSTOM_DECKS_EN);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const toggleVocabInCustomDeckEn = useAppStore((s) => s.toggleVocabInCustomDeckEn);
  const markDailyMissionStep = useAppStore((s) => s.markDailyMissionStep);
  const setAiSettingsOpen = useAppStore((s) => s.setAiSettingsOpen);

  const [sentence, setSentence] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<DictionarySentenceFeedback | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSentence('');
    setFeedback(null);
    setErrorMsg(null);
    setListening(false);
    recognitionRef.current?.stop();
  }, [entry?.id]);

  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      recognitionRef.current?.stop();
    };
  }, [entry, onClose]);

  if (!entry) return null;

  const isSaved = srsCards.some((c) => c.vocabId === entry.id);
  const primaryIpa = accent === 'en-GB' && entry.ipaUk ? entry.ipaUk : entry.ipaUs;

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sentence.trim();
    if (!clean || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await evaluateDictionarySentence({
        word: entry.word,
        meaningVi: entry.meaningVi,
        partOfSpeech: entry.partOfSpeech,
        userSentence: clean,
      });
      setFeedback(res);
      markDailyMissionStep('activeVocabDone');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể chấm câu lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Trình duyệt chưa hỗ trợ thu giọng nói trực tiếp. Hãy gõ câu vào ô bên dưới.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = accent;
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript ?? '';
      }
      setSentence(transcript.trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    setErrorMsg(null);
    rec.start();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Luyện đặt câu thực chiến với ${entry.word}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-[600px] max-h-[90dvh] flex flex-col rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <PenLine className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)] truncate">
              Kích hoạt từ chủ động · Đặt câu thực chiến
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng luyện đặt câu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Target Word Card */}
          <div className="p-4 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span lang="en" className="font-editorial text-[26px] font-semibold text-[var(--text-primary)] leading-none">
                    {entry.word}
                  </span>
                  {primaryIpa && (
                    <span className="font-pinyin text-[13px] text-[var(--accent-primary)]">
                      {primaryIpa}
                    </span>
                  )}
                  <Badge tone="outline">{entry.levelCode}</Badge>
                </div>
                {entry.meaningVi && (
                  <p className="text-[13.5px] text-[var(--text-primary)] font-medium">{entry.meaningVi}</p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <AudioTrigger text={entry.word} locale={accent} compact />
                <Button
                  type="button"
                  variant={isSaved ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => saveVocabToSrs(entry.id, 'en')}
                >
                  {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                  <span>{isSaved ? 'Đã lưu SRS' : 'Lưu SRS'}</span>
                </Button>
              </div>
            </div>

            {entry.syllables.length > 0 && <StressPatternBar syllables={entry.syllables} compact />}
            {entry.exampleEn && (
              <p lang="en" className="text-[12.5px] text-[var(--text-secondary)] italic pt-1 border-t border-[var(--border-subtle)]">
                Ví dụ mẫu: &ldquo;{entry.exampleEn}&rdquo;
              </p>
            )}
          </div>

          {/* Personal Deck Tagging */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-secondary)]">
              <FolderPlus className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Gắn vào Bộ từ cá nhân (tự lưu SRS)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {customDecks.map((deck) => {
                const active = deck.vocabIds.includes(entry.id);
                return (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => toggleVocabInCustomDeckEn(deck.id, entry.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[12px] font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                    )}
                  >
                    {active && <CheckCircle2 className="w-3 h-3" />}
                    <span>{deck.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Sentence Form */}
          <form onSubmit={(e) => void handleEvaluate(e)} className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="active-vocab-sentence"
                className="text-[13px] font-semibold text-[var(--text-primary)]"
              >
                Đặt 1 câu đời sống dùng &ldquo;{entry.word}&rdquo;
              </label>
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={listening ? 'Dừng thu giọng nói đặt câu' : 'Nói câu bằng micro'}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                  listening
                    ? 'border-[var(--semantic-danger)] bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                )}
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{listening ? 'Đang nghe...' : 'Nói câu'}</span>
              </button>
            </div>

            <textarea
              id="active-vocab-sentence"
              rows={2}
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              placeholder={`Ví dụ: viết 1 câu bạn có thể nói hôm nay có chứa "${entry.word}"...`}
              className="w-full p-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11.5px] text-[var(--text-tertiary)]">
                Đặt câu xong tự đánh dấu hoàn thành Chặng 2 trong Nhiệm vụ 10 phút hôm nay.
              </span>
              <Button type="submit" variant="primary" size="sm" disabled={submitting || !sentence.trim()}>
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Chấm câu &amp; Nâng cấp</span>
              </Button>
            </div>
          </form>

          {errorMsg && (
            <div className="p-3 rounded-[7px] bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)] text-[12.5px] flex flex-wrap items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClose();
                  setAiSettingsOpen(true);
                }}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Cài đặt AI</span>
              </Button>
            </div>
          )}

          {/* Evaluation Result */}
          {feedback && (
            <div className="p-4 rounded-[9px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/55 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone={feedback.score >= 75 ? 'success' : 'warning'}>
                    Điểm tự nhiên: {feedback.score}/100
                  </Badge>
                  <Badge tone="outline">
                    {feedback.usedAi ? 'Gemini AI Coach' : 'Kiểm tra nhanh Offline'}
                  </Badge>
                </div>
                {!feedback.usedAi && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      setAiSettingsOpen(true);
                    }}
                    className="text-[11.5px] font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Gắn Gemini Key để nâng cấp bản xứ →
                  </button>
                )}
              </div>

              <p className="text-[13px] text-[var(--text-primary)] leading-relaxed">{feedback.verdictVi}</p>

              {feedback.naturalUpgradeEn && (
                <div className="p-3 rounded-[7px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                      Phiên bản tự nhiên như người bản xứ
                    </span>
                    <AudioTrigger text={feedback.naturalUpgradeEn} locale={accent} compact />
                  </div>
                  <p lang="en" className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    {feedback.naturalUpgradeEn}
                  </p>
                  {feedback.naturalUpgradeVi && (
                    <p className="text-[12px] text-[var(--text-secondary)]">{feedback.naturalUpgradeVi}</p>
                  )}
                </div>
              )}

              {feedback.collocations.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                    Cụm collocation thực tế nên nhớ
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {feedback.collocations.map((col) => (
                      <span
                        key={col}
                        lang="en"
                        className="px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[12px] font-medium text-[var(--text-primary)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
