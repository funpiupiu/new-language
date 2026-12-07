import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { useAppStore } from '@core/stores/useAppStore';
import { ensureLangPrefs } from '@core/repositories/localStorageRepo';
import { speechService } from '@core/speech/speechService';
import {
  chatWithAiTutor,
  getAiConnectionMode,
  getStoredGeminiModel,
  type AiConnectionMode,
  type AiTutorMode,
  type AiTutorReply,
} from '@core/ai/geminiService';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  reply?: AiTutorReply;
  createdAt: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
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
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const MODES: Array<{ id: AiTutorMode; label: string; desc: string; icon: typeof MessageCircle }> = [
  {
    id: 'free_chat',
    label: 'Hội thoại tự do',
    desc: 'Trò chuyện & phản xạ tự nhiên',
    icon: MessageCircle,
  },
  {
    id: 'sentence_coach',
    label: 'Sửa câu & Nâng cấp',
    desc: 'Biến câu dịch từng từ thành câu bản xứ',
    icon: Wand2,
  },
  {
    id: 'grammar_tutor',
    label: 'Hỏi Từ vựng / Ngữ pháp',
    desc: 'Giải thích nhanh kèm 2 ví dụ thực tế',
    icon: BookOpen,
  },
  {
    id: 'work_interview',
    label: 'Phỏng vấn & Công việc',
    desc: 'Luyện phản xạ họp hành & phỏng vấn',
    icon: Briefcase,
  },
];

const STARTER_PROMPTS: Record<'en' | 'zh', Record<AiTutorMode, string[]>> = {
  en: {
    free_chat: [
      'Hi! Can we practice talking about my daily routine and work?',
      'I just finished a busy week and want to relax this weekend.',
      'Let’s roleplay ordering coffee and chatting with a barista.',
      'Can you ask me 3 casual questions to warm up my speaking?',
    ],
    sentence_coach: [
      'Check my sentence: "I very like this idea because it help us save many time."',
      'How can I say "Tôi muốn xin dời lịch họp sang chiều mai" naturally in English?',
      'Upgrade this email line: "Please reply me soon, I need the file today."',
      'Is "make a research" natural, or what collocation should I use?',
    ],
    grammar_tutor: [
      'Phân biệt nhanh Present Perfect và Past Simple trong giao tiếp hàng ngày?',
      'Khi nào dùng "used to", "be used to" và "get used to"?',
      'Cho mình 5 collocation hay dùng với động từ "take" và "make".',
      'Giải thích cụm phrasal verb "figure out" và "come up with" kèm ví dụ.',
    ],
    work_interview: [
      'Let’s practice a job interview. Please ask me "Tell me about yourself."',
      'How do I explain a difficult project challenge using the STAR method?',
      'Can we practice giving a 30-second standup update to my team?',
      'Ask me a tough question about my weaknesses and coach my answer.',
    ],
  },
  zh: {
    free_chat: [
      '你好！我们可以练习用中文聊一下今天的日常吗？',
      '我最近在学中文，想练习怎么点咖啡和点菜。',
      '周末你一般喜欢做什么？我们可以互相提问。',
      '请用简单的中文和我打招呼并问我三个问题。',
    ],
    sentence_coach: [
      'Sửa giúp mình câu: "我昨天去买很多东西在超市。"',
      'Nói "Tôi muốn đặt một bàn cho hai người vào tối nay" bằng Tiếng Trung tự nhiên?',
      'Phân biệt cách dùng "一点儿" và "有点儿" kèm ví dụ dễ nhớ.',
      'Nâng cấp câu: "我觉得这个工作很忙但是很有意思。"',
    ],
    grammar_tutor: [
      'Phân biệt nhanh chữ "了" ở cuối câu và sau động từ.',
      'Khi nào dùng "不" và khi nào dùng "没"?',
      'Giải thích cấu trúc "把" trong câu giao tiếp đời thường.',
      'Cho mình 5 mẫu câu lịch sự hay dùng khi nhờ người khác giúp.',
    ],
    work_interview: [
      '请帮我练习中文自我介绍，用于求职面试。',
      'Trong cuộc họp, nói "Tôi đồng ý với đề xuất này nhưng cần xem lại tiến độ" thế nào?',
      'Hãy đóng vai nhà tuyển dụng hỏi mình về kinh nghiệm làm việc bằng tiếng Trung.',
      'Cách viết một tin nhắn xin phép đồng nghiệp gửi tài liệu lịch sự bằng tiếng Trung?',
    ],
  },
};

function chatStorageKey(accountId: string | null, lang: 'en' | 'zh'): string {
  return `nl:v1:ai-chat:${accountId ?? 'guest'}:${lang}`;
}

function loadChatHistory(accountId: string | null, lang: 'en' | 'zh'): ChatMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(chatStorageKey(accountId, lang));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) ? parsed.slice(-30) : [];
  } catch {
    return [];
  }
}

function saveChatHistory(accountId: string | null, lang: 'en' | 'zh', messages: ChatMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(chatStorageKey(accountId, lang), JSON.stringify(messages.slice(-30)));
  } catch {
    // Ignore storage quota errors
  }
}

export function AiTutorPage() {
  const activeLang = useAppStore((s) => s.data.activeLang);
  const data = useAppStore((s) => s.data);
  const currentUser = useAppStore((s) => s.currentUser);
  const setAiSettingsOpen = useAppStore((s) => s.setAiSettingsOpen);
  const markDailyMissionStep = useAppStore((s) => s.markDailyMissionStep);
  const aiSettingsKey = useAppStore((s) => s.data.aiSettings?.geminiApiKey ?? '');
  const aiSettingsModel = useAppStore((s) => s.data.aiSettings?.geminiModel ?? '');

  const chatLang: 'en' | 'zh' = activeLang === 'zh' ? 'zh' : 'en';
  const prefs = ensureLangPrefs(data, chatLang);
  const speechLocale = chatLang === 'en' ? prefs.englishAccent ?? 'en-US' : 'zh-CN';

  const [mode, setMode] = useState<AiTutorMode>('free_chat');
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadChatHistory(currentUser?.id ?? null, chatLang)
  );
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [connMode, setConnMode] = useState<AiConnectionMode>('none');
  const [activeModel, setActiveModel] = useState<string>(() => getStoredGeminiModel());
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(loadChatHistory(currentUser?.id ?? null, chatLang));
    setErrorMsg(null);
  }, [currentUser?.id, chatLang]);

  useEffect(() => {
    let active = true;
    setActiveModel(getStoredGeminiModel());
    void getAiConnectionMode().then((m) => {
      if (active) setConnMode(m);
    });
    return () => {
      active = false;
    };
  }, [currentUser?.id, aiSettingsKey, aiSettingsModel]);

  useEffect(() => {
    if (typeof bottomRef.current?.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, sending]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const speakText = (text: string) => {
    void speechService.speak(text, speechLocale, prefs.audioRate);
  };

  const handleSend = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextWithUser = [...messages, userMsg];
    setMessages(nextWithUser);
    saveChatHistory(currentUser?.id ?? null, chatLang, nextWithUser);
    if (!overrideText) setInput('');
    setErrorMsg(null);
    setSending(true);

    try {
      const historyForApi = messages.map((m) => ({
        role: m.role,
        text: m.role === 'assistant' ? m.reply?.replyTarget || m.text : m.text,
      }));
      const reply = await chatWithAiTutor({
        language: chatLang,
        mode,
        history: historyForApi,
        userMessage: trimmed,
      });

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: reply.replyTarget,
        reply,
        createdAt: new Date().toISOString(),
      };
      const updated = [...nextWithUser, assistantMsg];
      setMessages(updated);
      saveChatHistory(currentUser?.id ?? null, chatLang, updated);
      if (chatLang === 'en') {
        markDailyMissionStep('speakingDone');
      }

      if (autoSpeak && reply.replyTarget) {
        speakText(reply.replyTarget);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Lỗi không xác định';
      if (raw === 'NO_GEMINI_CONFIG') {
        setErrorMsg(
          'Bạn chưa nhập Gemini API Key cho tài khoản này. Bấm "Mở Cài đặt AI" để dán Key miễn phí và bắt đầu trò chuyện.'
        );
      } else {
        setErrorMsg(`Không thể gọi Gemini AI: ${raw}`);
      }
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    saveChatHistory(currentUser?.id ?? null, chatLang, []);
    setErrorMsg(null);
    speechService.stop();
  };

  const toggleVoiceInput = () => {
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
      setErrorMsg('Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói (SpeechRecognition). Hãy dùng Chrome/Edge hoặc gõ trực tiếp.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = speechLocale;
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript ?? '';
      }
      setInput(transcript.trim());
    };
    rec.onerror = () => {
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
    };
    recognitionRef.current = rec;
    setListening(true);
    setErrorMsg(null);
    rec.start();
  };

  const starters = STARTER_PROMPTS[chatLang][mode];

  return (
    <AppShell breadcrumb="Gia sư AI">
      <div className="max-w-[920px] mx-auto px-4 md:px-8 py-6 md:py-8 flex flex-col gap-5">
        {/* Header Card */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent-primary)]" />
              <h1 className="font-editorial text-[24px] md:text-[28px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] leading-tight">
                Gia sư Gemini AI ({chatLang === 'en' ? 'Tiếng Anh' : 'Tiếng Trung'})
              </h1>
            </div>
            <p className="text-[13.5px] text-[var(--text-secondary)]">
              Trò chuyện trực tiếp bằng văn bản hoặc giọng nói, nhận phản hồi bản xứ và giải thích tức thì.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={connMode === 'none' ? 'warning' : 'success'}>
              {connMode === 'none' ? 'Chưa cấu hình AI' : `${activeModel} · ${connMode === 'byok' ? 'BYOK' : 'LAN'}`}
            </Badge>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setAutoSpeak((v) => !v)}
              aria-label={autoSpeak ? 'Tắt tự động đọc giọng AI' : 'Bật tự động đọc giọng AI'}
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{autoSpeak ? 'Tự đọc Voice' : 'Tắt Voice'}</span>
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setAiSettingsOpen(true)}>
              <Settings className="w-3.5 h-3.5" />
              <span>Cài đặt AI</span>
            </Button>
            {messages.length > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={handleClearChat}>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa chat</span>
              </Button>
            )}
          </div>
        </div>

        {/* Tutoring Mode Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2" role="tablist" aria-label="Chế độ Gia sư AI">
          {MODES.map(({ id, label, desc, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={cn(
                  'text-left p-3 rounded-[9px] border transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                )}
              >
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--text-primary)]">
                  <Icon
                    className={cn(
                      'w-3.5 h-3.5 shrink-0',
                      active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
                    )}
                  />
                  <span className="truncate">{label}</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-1">{desc}</p>
              </button>
            );
          })}
        </div>

        {/* Chat Workspace Card */}
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col min-h-[440px] max-h-[65dvh]">
          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 bg-[var(--bg-canvas)]/50">
            {messages.length === 0 ? (
              <div className="py-6 text-center space-y-4 max-w-[600px] mx-auto">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-tint)] text-[var(--accent-primary)]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Bắt đầu trò chuyện cùng Gia sư AI
                  </h2>
                  <p className="text-[12.5px] text-[var(--text-secondary)]">
                    Chọn một gợi ý nhanh bên dưới, gõ câu hỏi hoặc bấm biểu tượng Micro để nói trực tiếp.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left pt-1">
                  {starters.map((promptText) => (
                    <button
                      key={promptText}
                      type="button"
                      onClick={() => void handleSend(promptText)}
                      disabled={sending}
                      className="p-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-[12.5px] text-[var(--text-primary)] leading-snug transition-colors cursor-pointer"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[85%] md:max-w-[75%] px-4 py-2.5 rounded-[12px] rounded-br-[3px] bg-[var(--accent-primary)] text-white text-[13.5px] leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </div>
                  ) : (
                    <div className="max-w-[92%] md:max-w-[82%] p-4 rounded-[12px] rounded-bl-[3px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5 shadow-xs">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[14px] font-medium text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                          {msg.reply?.replyTarget || msg.text}
                        </p>
                        <button
                          type="button"
                          onClick={() => speakText(msg.reply?.replyTarget || msg.text)}
                          aria-label="Nghe AI phát âm câu trả lời"
                          className="p-1.5 rounded-[6px] text-[var(--accent-primary)] hover:bg-[var(--accent-tint)] cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {msg.reply?.replyVi && (
                        <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)] pt-2">
                          {msg.reply.replyVi}
                        </p>
                      )}

                      {(msg.reply?.coachTipVi || msg.reply?.betterPhrasing) && (
                        <div className="p-2.5 rounded-[7px] bg-[var(--accent-tint)]/70 border border-[var(--accent-primary)]/20 text-[12px] space-y-1">
                          {msg.reply.coachTipVi && (
                            <p className="text-[var(--text-primary)]">
                              <strong className="text-[var(--accent-primary)]">Góp ý:</strong> {msg.reply.coachTipVi}
                            </p>
                          )}
                          {msg.reply.betterPhrasing && (
                            <p className="text-[var(--text-primary)]">
                              <strong className="text-[var(--accent-primary)]">Bản xứ hơn:</strong>{' '}
                              <span className="font-medium">{msg.reply.betterPhrasing}</span>
                            </p>
                          )}
                        </div>
                      )}

                      {msg.reply?.followUpPrompt && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => void handleSend(msg.reply?.followUpPrompt)}
                            disabled={sending}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[11.5px] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Gợi ý tiếp: {msg.reply.followUpPrompt}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] text-[var(--text-secondary)]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-primary)]" />
                  <span>Gia sư Gemini đang trả lời...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="px-4 py-2.5 bg-[var(--semantic-danger-tint)] border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--semantic-danger)]">
              <span>{errorMsg}</span>
              <Button type="button" variant="secondary" size="sm" onClick={() => setAiSettingsOpen(true)}>
                Mở Cài đặt AI
              </Button>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-end gap-2"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={listening ? 'Dừng thu giọng nói' : 'Nói bằng micro'}
              title={listening ? 'Đang nghe... bấm để dừng' : `Nói trực tiếp (${speechLocale})`}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-[8px] border transition-colors cursor-pointer shrink-0',
                listening
                  ? 'border-[var(--semantic-danger)] bg-[var(--semantic-danger-tint)] text-[var(--semantic-danger)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
              )}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <textarea
              aria-label="Nhập tin nhắn trò chuyện với Gia sư AI"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={
                chatLang === 'en'
                  ? 'Nhập hoặc nói Tiếng Anh / hỏi ngữ pháp bằng Tiếng Việt... (Enter để gửi)'
                  : 'Nhập hoặc nói Tiếng Trung / hỏi ngữ pháp bằng Tiếng Việt... (Enter để gửi)'
              }
              className="flex-1 min-h-[40px] max-h-[120px] px-3 py-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
            />

            <Button type="submit" variant="primary" size="md" disabled={sending || !input.trim()} aria-label="Gửi tin nhắn AI">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Gửi</span>
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
