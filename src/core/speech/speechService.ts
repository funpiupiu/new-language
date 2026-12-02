import type { AudioRate } from '@core/domain/types';

export type SpeechCapabilityStatus = 'checking' | 'ready' | 'unavailable';

export interface SpeakResult {
  ok: boolean;
  aborted?: boolean;
  fallbackMessage?: string;
}

function getFallbackMessage(locale: string, reason: 'unsupported' | 'no-voice' | 'error'): string {
  const isZh = locale.toLowerCase().startsWith('zh');
  if (reason === 'unsupported') {
    return isZh
      ? 'Trình duyệt chưa hỗ trợ Web Speech API. Bạn vẫn có thể học theo đường cao độ thanh điệu và chú thích khẩu hình.'
      : 'Trình duyệt chưa hỗ trợ Web Speech API. Bạn vẫn có thể học theo phiên âm IPA, nhịp trọng âm và hướng dẫn khẩu hình.';
  }
  if (reason === 'no-voice') {
    return isZh
      ? 'Máy chưa bật gói giọng đọc Tiếng Trung (zh-CN). Hãy bật trong Windows Settings → Time & Language → Speech hoặc dùng Microsoft Edge.'
      : `Máy chưa có gói giọng đọc (${locale}). Bạn có thể chuyển sang giọng US/UK khác trên thanh công cụ hoặc dùng Microsoft Edge để có giọng Natural.`;
  }
  return 'Không thể phát âm thanh lúc này. Vui lòng thử lại hoặc kiểm tra quyền âm thanh trình duyệt.';
}

class SpeechService {
  private voicesLoaded = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }

  private async ensureVoices(timeoutMs = 800): Promise<SpeechSynthesisVoice[]> {
    if (!this.isSupported()) return [];
    const current = window.speechSynthesis.getVoices();
    if (current.length > 0) {
      this.cachedVoices = current;
      this.voicesLoaded = true;
      return current;
    }
    if (this.voicesLoaded) return this.cachedVoices;

    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        const list = window.speechSynthesis.getVoices();
        this.cachedVoices = list;
        this.voicesLoaded = true;
        resolve(list);
      };

      const timer = window.setTimeout(finish, timeoutMs);
      const handleChanged = () => {
        window.clearTimeout(timer);
        window.speechSynthesis.removeEventListener?.('voiceschanged', handleChanged);
        finish();
      };

      window.speechSynthesis.addEventListener?.('voiceschanged', handleChanged);
    });
  }

  private scoreVoice(voice: SpeechSynthesisVoice, locale: string): number {
    const target = locale.toLowerCase().replace('_', '-');
    const prefix = target.split('-')[0];
    const lang = voice.lang.toLowerCase().replace('_', '-');

    let score = 0;
    if (lang === target) score += 100;
    else if (prefix === 'zh' && (lang.startsWith('zh-cn') || lang.startsWith('zh-hans'))) score += 80;
    else if (lang.startsWith(prefix)) score += 40;
    else return 0;

    // Prefer modern Natural / Neural voices (e.g. Microsoft Edge Natural, Google) over legacy SAPI5
    if (/natural|neural|online/i.test(voice.name)) score += 35;
    else if (/google|samantha|daniel|aria|jenny|sonia|libby|xiaoxiao|yunxi/i.test(voice.name)) score += 20;
    else if (voice.localService) score += 5;

    return score;
  }

  private selectBestVoice(voices: SpeechSynthesisVoice[], locale: string): SpeechSynthesisVoice | null {
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = 0;
    for (const v of voices) {
      const s = this.scoreVoice(v, locale);
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    }
    return best;
  }

  public async detectCapability(locale = 'zh-CN'): Promise<SpeechCapabilityStatus> {
    if (!this.isSupported()) return 'unavailable';
    const voices = await this.ensureVoices();
    if (voices.length === 0) return 'unavailable';
    return this.selectBestVoice(voices, locale) ? 'ready' : 'unavailable';
  }

  public stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  public async speak(text: string, locale = 'zh-CN', rate: AudioRate = 1.0): Promise<SpeakResult> {
    if (!this.isSupported()) {
      return { ok: false, fallbackMessage: getFallbackMessage(locale, 'unsupported') };
    }

    const voices = await this.ensureVoices();
    const voice = this.selectBestVoice(voices, locale);

    if (!voice) {
      return { ok: false, fallbackMessage: getFallbackMessage(locale, 'no-voice') };
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice.lang || locale;
      utterance.voice = voice;
      utterance.rate = rate;
      utterance.pitch = 1.0;

      window.speechSynthesis.speak(utterance);
      return { ok: true };
    } catch {
      return { ok: false, fallbackMessage: getFallbackMessage(locale, 'error') };
    }
  }

  /**
   * Speaks text and resolves only when playback finishes, errors, or is aborted via AbortSignal.
   * Essential for accurate AudioTrigger state and sequential Shadowing Auto-Play.
   */
  public async speakAndWait(
    text: string,
    locale = 'zh-CN',
    rate: AudioRate = 1.0,
    signal?: AbortSignal
  ): Promise<SpeakResult> {
    if (signal?.aborted) return { ok: false, aborted: true };
    if (!this.isSupported()) {
      return { ok: false, fallbackMessage: getFallbackMessage(locale, 'unsupported') };
    }

    const voices = await this.ensureVoices();
    if (signal?.aborted) return { ok: false, aborted: true };

    const voice = this.selectBestVoice(voices, locale);
    if (!voice) {
      return { ok: false, fallbackMessage: getFallbackMessage(locale, 'no-voice') };
    }

    return new Promise((resolve) => {
      let settled = false;
      const done = (result: SpeakResult) => {
        if (settled) return;
        settled = true;
        signal?.removeEventListener('abort', onAbort);
        window.clearTimeout(safetyTimer);
        resolve(result);
      };

      const onAbort = () => {
        window.speechSynthesis.cancel();
        done({ ok: false, aborted: true });
      };

      signal?.addEventListener('abort', onAbort, { once: true });

      // Safety watchdog in case a browser drops the onend event on long utterances
      const estimatedMs = Math.max(4000, Math.min(45000, text.length * 140));
      const safetyTimer = window.setTimeout(() => done({ ok: true }), estimatedMs);

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voice.lang || locale;
        utterance.voice = voice;
        utterance.rate = rate;
        utterance.pitch = 1.0;

        utterance.onend = () => done({ ok: true });
        utterance.onerror = (ev) => {
          if (ev.error === 'canceled' || ev.error === 'interrupted') {
            done({ ok: false, aborted: true });
          } else {
            done({ ok: false, fallbackMessage: getFallbackMessage(locale, 'error') });
          }
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        done({ ok: false, fallbackMessage: getFallbackMessage(locale, 'error') });
      }
    });
  }
}

export const speechService = new SpeechService();
