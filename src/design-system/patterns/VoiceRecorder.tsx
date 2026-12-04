import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Mic, RotateCcw, Sparkles, Square, Trash2 } from 'lucide-react';
import { evaluateEnglishSpeech, type SpeechEvaluationResult } from '@core/ai/geminiService';
import { useAppStore } from '@core/stores/useAppStore';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { cn } from '@shared/cn';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface VoiceRecorderProps {
  label?: string;
  compact?: boolean;
  className?: string;
  locale?: string;
  contextPrompt?: string;
  targetPhrases?: string[];
  onPhraseMatched?: (phrase: string) => void;
  onTranscriptChange?: (transcript: string) => void;
}

/**
 * 100% local in-browser Voice Mirror + Live Speech-to-Text Coach.
 * Audio recordings stay strictly in RAM (Object URL) and are never uploaded.
 * When SpeechRecognition is supported, transcribes live English speech, calculates WPM,
 * and auto-detects target phrases to give immediate speaking feedback.
 */
export function VoiceRecorder({
  label = 'Thu âm giọng bạn để tự đối chiếu',
  compact = false,
  className,
  locale = 'en-US',
  contextPrompt,
  targetPhrases,
  onPhraseMatched,
  onTranscriptChange,
}: VoiceRecorderProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<SpeechEvaluationResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const notifiedPhrasesRef = useRef<Set<string>>(new Set());
  const onPhraseMatchedRef = useRef(onPhraseMatched);
  onPhraseMatchedRef.current = onPhraseMatched;
  const onTranscriptChangeRef = useRef(onTranscriptChange);
  onTranscriptChangeRef.current = onTranscriptChange;

  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const fullTranscript = `${finalTranscript} ${interimTranscript}`.trim();

  useEffect(() => {
    if (fullTranscript) {
      onTranscriptChangeRef.current?.(fullTranscript);
    }
  }, [fullTranscript]);

  const matchedPhrases = useMemo(() => {
    if (!targetPhrases || targetPhrases.length === 0 || !fullTranscript) return [];
    const normTranscript = normalizeForMatch(fullTranscript);
    return targetPhrases.filter((phrase) => {
      const normPhrase = normalizeForMatch(phrase);
      if (!normPhrase) return false;
      if (normTranscript.includes(normPhrase)) return true;
      const tokens = normPhrase.split(' ').filter((w) => w.length > 2);
      return tokens.length >= 2 && tokens.every((w) => normTranscript.includes(w));
    });
  }, [targetPhrases, fullTranscript]);

  useEffect(() => {
    if (!onPhraseMatchedRef.current || matchedPhrases.length === 0) return;
    for (const phrase of matchedPhrases) {
      if (!notifiedPhrasesRef.current.has(phrase)) {
        notifiedPhrasesRef.current.add(phrase);
        onPhraseMatchedRef.current(phrase);
      }
    }
  }, [matchedPhrases]);

  const stopRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition instance
      }
      recognitionRef.current = null;
    }
  };

  const cleanupStream = () => {
    stopRecognition();
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupStream();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecognition = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = locale;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let addedFinal = '';
        let liveInterim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) {
            addedFinal += `${text} `;
          } else {
            liveInterim += `${text} `;
          }
        }
        if (addedFinal.trim()) {
          setFinalTranscript((prev) => `${prev} ${addedFinal}`.trim());
        }
        setInterimTranscript(liveInterim.trim());
      };
      rec.onerror = () => {
        // Keep audio recording running smoothly even if speech recognition hits an error
      };
      rec.onend = () => {
        setInterimTranscript('');
      };
      rec.start();
      recognitionRef.current = rec;
    } catch {
      recognitionRef.current = null;
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg('Trình duyệt hiện tại chưa hỗ trợ ghi âm cục bộ (MediaRecorder).');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      setFinalTranscript('');
      setInterimTranscript('');
      setAiResult(null);
      setAiError(null);
      notifiedPhrasesRef.current.clear();

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        cleanupStream();
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          const nextUrl = URL.createObjectURL(blob);
          setAudioUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextUrl;
          });
          setStatus('recorded');
        } else {
          setStatus('idle');
        }
      };

      recorder.start();
      startRecognition();
      setElapsedSec(0);
      setStatus('recording');
      timerRef.current = window.setInterval(() => {
        setElapsedSec((s) => s + 1);
      }, 1000);
    } catch {
      cleanupStream();
      setErrorMsg('Chưa được cấp quyền Micro. Hãy cho phép quyền Micro trên trình duyệt để thu âm.');
      setStatus('idle');
    }
  };

  const stopRecording = () => {
    stopRecognition();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      cleanupStream();
      setStatus('idle');
    }
  };

  const clearRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setElapsedSec(0);
    setFinalTranscript('');
    setInterimTranscript('');
    setAiResult(null);
    setAiError(null);
    notifiedPhrasesRef.current.clear();
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleEvaluateWithGemini = async () => {
    if (!fullTranscript) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const result = await evaluateEnglishSpeech({
        transcript: fullTranscript,
        contextPrompt: contextPrompt || label,
        targetPhrases,
      });
      setAiResult(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể gọi Gemini AI.';
      if (msg === 'NO_GEMINI_CONFIG') {
        useAppStore.getState().setAiSettingsOpen(true);
        setAiError('Hãy nhập Gemini API Key miễn phí (hoặc bật .env trên LAN) để chấm bài nói.');
      } else {
        setAiError(msg);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const formatTime = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const wordCount = fullTranscript ? fullTranscript.split(/\s+/).filter(Boolean).length : 0;
  const speakingWpm = wordCount >= 4 && elapsedSec >= 3 ? Math.round((wordCount / elapsedSec) * 60) : null;

  return (
    <div
      className={cn(
        'rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]',
        compact ? 'p-2.5' : 'p-3.5',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn(
              'inline-flex h-6 w-6 items-center justify-center rounded-full shrink-0',
              status === 'recording'
                ? 'bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)] animate-pulse'
                : 'bg-[var(--accent-tint)] text-[var(--accent-primary)]'
            )}
          >
            <Mic className="w-3.5 h-3.5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-[var(--text-primary)] truncate">
              {status === 'recording' ? `Đang thu âm · ${formatTime(elapsedSec)}` : label}
            </div>
            {!compact && status === 'idle' && (
              <div className="text-[11px] text-[var(--text-tertiary)]">
                {speechSupported
                  ? 'Lưu cục bộ + tự động chép lời & chấm cụm từ mục tiêu trực tiếp khi bạn nói.'
                  : 'Lưu tạm cục bộ trên trình duyệt — không gửi dữ liệu ra ngoài.'}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {status === 'idle' && (
            <button
              type="button"
              onClick={() => void startRecording()}
              className="tactile-press inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[6px] border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[12px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Bắt đầu thu</span>
            </button>
          )}

          {status === 'recording' && (
            <button
              type="button"
              onClick={stopRecording}
              className="tactile-press inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[6px] border border-[var(--semantic-danger)] bg-[var(--semantic-danger)] text-[12px] font-semibold text-white cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Dừng thu</span>
            </button>
          )}

          {status === 'recorded' && (
            <>
              <button
                type="button"
                onClick={() => void startRecording()}
                className="tactile-press inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Thu lại</span>
              </button>
              <button
                type="button"
                onClick={clearRecording}
                aria-label="Xóa bản thu"
                className="tactile-press inline-flex items-center justify-center h-8 w-8 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-tertiary)] hover:text-[var(--semantic-danger)] hover:border-[var(--semantic-danger)] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Live / Final Speech-to-Text Transcript & Target Phrase Coverage */}
      {fullTranscript && (
        <div className="mt-2.5 p-3 rounded-[7px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
              <Sparkles className="w-3 h-3" />
              <span>Bản chép lời trực tiếp ({locale === 'en-GB' ? 'UK' : 'US'})</span>
            </span>
            <div className="flex items-center gap-2 font-mono-meta text-[var(--text-tertiary)]">
              <span>{wordCount} từ</span>
              {speakingWpm && <span>· ~{speakingWpm} từ/phút</span>}
              {targetPhrases && targetPhrases.length > 0 && (
                <span className="text-[var(--semantic-success)] font-semibold">
                  · Trúng {matchedPhrases.length}/{targetPhrases.length} cụm
                </span>
              )}
            </div>
          </div>

          <p lang="en" className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
            {finalTranscript}
            {interimTranscript && (
              <span className="text-[var(--text-tertiary)] italic"> {interimTranscript}</span>
            )}
          </p>

          {matchedPhrases.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {matchedPhrases.map((p) => (
                <span
                  key={p}
                  lang="en"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[var(--semantic-success-tint)] text-[var(--semantic-success)] text-[11px] font-medium"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{p}</span>
                </span>
              ))}
            </div>
          )}

          {/* Gemini AI Speech Coach Action */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleEvaluateWithGemini()}
              className="tactile-press inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-[6px] border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[12px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors cursor-pointer disabled:opacity-60"
            >
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{aiLoading ? 'Gemini đang phân tích...' : 'Nhờ Gemini chấm & nâng cấp'}</span>
            </button>
            {aiError && <span className="text-[11.5px] text-[var(--semantic-danger)]">{aiError}</span>}
          </div>

          {aiResult && (
            <div className="mt-2 p-3 rounded-[7px] border border-[var(--accent-border)] bg-[var(--bg-surface)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--accent-primary)]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Nhận xét từ Gia sư Gemini AI</span>
                </span>
                <div className="flex items-center gap-1.5 font-mono-meta text-[11.5px]">
                  <span className="px-2 py-0.5 rounded bg-[var(--accent-tint)] text-[var(--accent-primary)] font-semibold">
                    Band {aiResult.bandEstimate}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--semantic-success-tint)] text-[var(--semantic-success)] font-semibold">
                    Tự nhiên {aiResult.naturalnessScore}/100
                  </span>
                </div>
              </div>

              <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                <strong className="text-[var(--text-primary)]">Điểm tốt:</strong> {aiResult.strengthsVi}
              </p>

              {aiResult.corrections && aiResult.corrections.length > 0 && (
                <div className="space-y-1.5">
                  {aiResult.corrections.map((c, idx) => (
                    <div
                      key={`${c.original}-${idx}`}
                      className="p-2 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[12px] space-y-0.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5" lang="en">
                        <span className="line-through text-[var(--semantic-danger)]">{c.original}</span>
                        <ArrowRight className="w-3 h-3 text-[var(--text-tertiary)] shrink-0" />
                        <span className="font-semibold text-[var(--semantic-success)]">{c.better}</span>
                      </div>
                      <p className="text-[var(--text-secondary)]">{c.reasonVi}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-2.5 rounded-[7px] bg-[var(--accent-tint)]/35 border border-[var(--accent-border)] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                    Phiên bản nâng cấp chuẩn bản xứ
                  </span>
                  <AudioTrigger text={aiResult.upgradedVersionEn} locale={locale} compact />
                </div>
                <p lang="en" className="font-editorial text-[14.5px] text-[var(--text-primary)] leading-relaxed">
                  &ldquo;{aiResult.upgradedVersionEn}&rdquo;
                </p>
                <p className="text-[12px] text-[var(--text-secondary)]">{aiResult.upgradedVersionVi}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {status === 'recorded' && audioUrl && (
        <div className="mt-2.5 pt-2.5 border-t border-[var(--border-subtle)]">
          <audio controls src={audioUrl} className="w-full h-9" />
        </div>
      )}

      {errorMsg && (
        <p className="mt-2 text-[12px] text-[var(--semantic-warning)] leading-relaxed">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
