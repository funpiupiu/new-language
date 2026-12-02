import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Trash2 } from 'lucide-react';
import { cn } from '@shared/cn';

interface VoiceRecorderProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

/**
 * 100% local in-browser Voice Mirror using MediaRecorder API.
 * Recordings stay strictly in RAM (Object URL) and are never uploaded.
 */
export function VoiceRecorder({
  label = 'Thu âm giọng bạn để tự đối chiếu',
  compact = false,
  className,
}: VoiceRecorderProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const cleanupStream = () => {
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
    setStatus('idle');
    setErrorMsg(null);
  };

  const formatTime = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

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
                Lưu tạm cục bộ trên trình duyệt — không gửi dữ liệu ra ngoài.
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {status === 'idle' && (
            <button
              type="button"
              onClick={() => void startRecording()}
              className="tactile-press inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[12px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Bắt đầu thu</span>
            </button>
          )}

          {status === 'recording' && (
            <button
              type="button"
              onClick={stopRecording}
              className="tactile-press inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] border border-[var(--semantic-danger)] bg-[var(--semantic-danger)] text-[12px] font-semibold text-white cursor-pointer"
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
                className="tactile-press inline-flex items-center gap-1 h-7 px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Thu lại</span>
              </button>
              <button
                type="button"
                onClick={clearRecording}
                aria-label="Xóa bản thu"
                className="tactile-press inline-flex items-center justify-center h-7 w-7 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-tertiary)] hover:text-[var(--semantic-danger)] hover:border-[var(--semantic-danger)] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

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
