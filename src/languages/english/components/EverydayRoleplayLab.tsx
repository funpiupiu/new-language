import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import type { EnglishAccent } from '@core/domain/types';
import { continueRoleplayWithAi } from '@core/ai/geminiService';
import { useAppStore } from '@core/stores/useAppStore';
import { EVERYDAY_SCENARIOS } from '@langs/english/data/everydayScenarios';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { VoiceRecorder } from '@ds/patterns/VoiceRecorder';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

interface EverydayRoleplayLabProps {
  accent: EnglishAccent;
}

interface AiChatMessage {
  id: string;
  role: 'partner' | 'user';
  textEn: string;
  textVi?: string;
  quickFeedbackVi?: string;
  nativeUpgradeEn?: string;
}

export function EverydayRoleplayLab({ accent }: EverydayRoleplayLabProps) {
  const [scenarioId, setScenarioId] = useState(EVERYDAY_SCENARIOS[0].id);
  const [roleplayMode, setRoleplayMode] = useState<'guided' | 'ai'>('guided');
  const [turnIdx, setTurnIdx] = useState(0);
  const [showPartnerVi, setShowPartnerVi] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [checkedPhrases, setCheckedPhrases] = useState<Record<string, boolean>>({});
  const [completedScenarios, setCompletedScenarios] = useState<Record<string, boolean>>({});

  // Dynamic AI Roleplay chat state
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiSending, setAiSending] = useState(false);
  const [aiChatError, setAiChatError] = useState<string | null>(null);

  const scenarioIdx = EVERYDAY_SCENARIOS.findIndex((s) => s.id === scenarioId);
  const scenario = EVERYDAY_SCENARIOS[scenarioIdx >= 0 ? scenarioIdx : 0];
  const turn = scenario.turns[turnIdx] ?? scenario.turns[0];
  const nextScenario = EVERYDAY_SCENARIOS[(scenarioIdx + 1) % EVERYDAY_SCENARIOS.length];

  useEffect(() => {
    setTurnIdx(0);
    setShowPartnerVi(false);
    setShowModel(false);
    setCheckedPhrases({});
    const opening = scenario.turns[0];
    setAiMessages([
      {
        id: `${scenario.id}-open`,
        role: 'partner',
        textEn: opening.partnerLineEn,
        textVi: opening.partnerLineVi,
      },
    ]);
    setAiInput('');
    setAiChatError(null);
  }, [scenarioId, scenario]);

  const handleSendAiReply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const userText = aiInput.trim();
    if (!userText || aiSending) return;

    setAiSending(true);
    setAiChatError(null);
    const history = aiMessages.map((m) => ({ role: m.role, text: m.textEn }));

    try {
      const reply = await continueRoleplayWithAi({
        scenarioTitleEn: scenario.titleEn,
        scenarioSettingVi: scenario.settingVi,
        partnerRole: scenario.turns[0].partnerSpeaker,
        history,
        userMessage: userText,
      });

      setAiMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          textEn: userText,
          quickFeedbackVi: reply.quickFeedbackVi,
          nativeUpgradeEn: reply.nativeUpgradeEn,
        },
        {
          id: `p-${Date.now() + 1}`,
          role: 'partner',
          textEn: reply.partnerReplyEn,
          textVi: reply.partnerReplyVi,
        },
      ]);
      setAiInput('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kết nối Gemini AI.';
      if (msg === 'NO_GEMINI_CONFIG') {
        useAppStore.getState().setAiSettingsOpen(true);
        setAiChatError('Hãy nhập Gemini API Key miễn phí (hoặc bật .env LAN) để đối thoại tự do.');
      } else {
        setAiChatError(msg);
      }
    } finally {
      setAiSending(false);
    }
  };

  useEffect(() => {
    setShowPartnerVi(false);
    setShowModel(false);
  }, [turnIdx]);

  const togglePhrase = (phrase: string) => {
    const key = `${turn.id}:${phrase}`;
    setCheckedPhrases((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const usedInTurn = turn.targetPhrases.filter((p) => checkedPhrases[`${turn.id}:${p}`]).length;
  const isLastTurn = turnIdx === scenario.turns.length - 1;

  return (
    <div className="editorial-card-fade space-y-5">
      {/* Intro Banner */}
      <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-[21px] font-medium text-[var(--text-primary)]">
            Phòng Nhập Vai Giao Tiếp Đời Sống ({EVERYDAY_SCENARIOS.length} Tình huống)
          </h2>
          <Badge tone="accent">Nghe đối phương → Tự nói → So sánh bản xứ</Badge>
        </div>
        <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
          Mỗi tình huống gồm 3 lượt đối đáp thực tế: bấm nghe lời đối phương, né bẫy dịch từng chữ, thu âm câu trả lời của bạn (tự chấm cụm từ trực tiếp) rồi mở câu mẫu chuẩn bản xứ để đối chiếu.
        </p>
      </div>

      {/* Scenario Selector Strip */}
      <div
        role="tablist"
        aria-label="Chọn tình huống giao tiếp đời sống"
        className="flex flex-nowrap overflow-x-auto no-scrollbar lg:grid lg:grid-cols-4 gap-2 pb-1"
      >
        {EVERYDAY_SCENARIOS.map((sc) => {
          const active = sc.id === scenario.id;
          const done = Boolean(completedScenarios[sc.id]);
          return (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setScenarioId(sc.id)}
              className={cn(
                'min-w-[186px] lg:min-w-0 p-3 rounded-[9px] border text-left transition-colors cursor-pointer shrink-0 flex flex-col justify-between gap-1.5',
                active
                  ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] shadow-[0_1px_3px_rgba(0,0,0,0.05)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              )}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-mono-meta text-[10.5px] font-semibold text-[var(--accent-primary)]">
                  {sc.code} · {sc.levelCode}
                </span>
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)] shrink-0" />
                ) : (
                  <span className="text-[10.5px] text-[var(--text-tertiary)]">{sc.categoryVi}</span>
                )}
              </div>
              <div className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
                {sc.titleVi}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Scenario Stage */}
      <article className="p-4 sm:p-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
        <header className="pb-4 border-b border-[var(--border-subtle)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">{scenario.code}</Badge>
              <Badge tone="outline">{scenario.levelCode}</Badge>
              <span className="text-[12px] text-[var(--text-tertiary)]">
                Lượt {turnIdx + 1}/{scenario.turns.length}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {scenario.turns.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTurnIdx(i)}
                  aria-label={`Chuyển tới lượt ${i + 1}`}
                  className={cn(
                    'h-2 rounded-full transition-all cursor-pointer',
                    i === turnIdx
                      ? 'w-7 bg-[var(--accent-primary)]'
                      : i < turnIdx
                        ? 'w-2.5 bg-[var(--semantic-success)]'
                        : 'w-2.5 bg-[var(--border-strong)]'
                  )}
                />
              ))}
            </div>
          </div>
          <h3 className="font-editorial text-[22px] sm:text-[24px] font-medium text-[var(--text-primary)] leading-snug">
            {scenario.titleVi}
          </h3>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            <strong>Bối cảnh:</strong> {scenario.settingVi}
          </p>

          {/* Mode Toggle: Guided 3-Turn Script vs Free-Form Gemini AI Roleplay */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => setRoleplayMode('guided')}
                className={cn(
                  'px-3 py-1 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer',
                  roleplayMode === 'guided'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                Kịch bản 3 lượt (Cố định)
              </button>
              <button
                type="button"
                onClick={() => setRoleplayMode('ai')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer',
                  roleplayMode === 'ai'
                    ? 'bg-[var(--accent-primary)] text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hội thoại Tự do với Gemini AI</span>
              </button>
            </div>
          </div>
        </header>

        {roleplayMode === 'ai' ? (
          <div className="space-y-4">
            {/* Dynamic AI Conversation Thread */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {aiMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'p-3.5 rounded-[10px] border space-y-2',
                    msg.role === 'partner'
                      ? 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
                      : 'bg-[var(--accent-tint)]/35 border-[var(--accent-border)]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                      {msg.role === 'partner' ? scenario.turns[0].partnerSpeaker : 'BẠN (YOU)'}
                    </span>
                    <AudioTrigger text={msg.textEn} locale={accent} compact />
                  </div>
                  <p lang="en" className="font-editorial text-[16.5px] text-[var(--text-primary)] leading-relaxed">
                    {msg.textEn}
                  </p>
                  {msg.textVi && (
                    <p className="text-[12.5px] text-[var(--text-secondary)] pt-1.5 border-t border-[var(--border-subtle)]">
                      {msg.textVi}
                    </p>
                  )}
                  {msg.quickFeedbackVi && (
                    <div className="pt-2 border-t border-[var(--accent-border)]/50 space-y-1 text-[12px]">
                      <div className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--accent-primary)]">Góp ý Gemini:</strong> {msg.quickFeedbackVi}
                      </div>
                      {msg.nativeUpgradeEn && (
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          <span lang="en" className="text-[12.5px] font-medium text-[var(--semantic-success)]">
                            Bản xứ hơn: &ldquo;{msg.nativeUpgradeEn}&rdquo;
                          </span>
                          <AudioTrigger text={msg.nativeUpgradeEn} locale={accent} compact />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Voice or Text Reply Input */}
            <VoiceRecorder
              key={`${scenario.id}-ai-voice`}
              compact
              label="Nói câu trả lời (tự điền vào ô gửi bên dưới)"
              locale={accent}
              contextPrompt={`Roleplay: ${scenario.titleEn}`}
              onTranscriptChange={(txt) => setAiInput(txt)}
            />

            <form onSubmit={(e) => void handleSendAiReply(e)} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Gõ hoặc thu âm câu trả lời Tiếng Anh của bạn..."
                aria-label="Nhập câu đối thoại Tiếng Anh với Gemini AI"
                className="flex-1 h-10 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <div className="flex items-center gap-1.5 shrink-0">
                <Button type="submit" variant="primary" size="sm" disabled={aiSending || !aiInput.trim()} className="h-10">
                  {aiSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{aiSending ? 'Đang phản hồi...' : 'Gửi'}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-10"
                  onClick={() => {
                    const opening = scenario.turns[0];
                    setAiMessages([
                      {
                        id: `${scenario.id}-open-${Date.now()}`,
                        role: 'partner',
                        textEn: opening.partnerLineEn,
                        textVi: opening.partnerLineVi,
                      },
                    ]);
                    setAiChatError(null);
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </form>

            {aiChatError && (
              <p className="text-[12.5px] text-[var(--semantic-danger)] font-medium">{aiChatError}</p>
            )}
          </div>
        ) : (
          <>
        {/* Partner Line Bubble */}
        <section className="p-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{turn.partnerSpeaker} NÓI:</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPartnerVi((v) => !v)}
                className="inline-flex items-center gap-1 text-[12px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showPartnerVi ? 'Ẩn dịch' : 'Xem dịch'}</span>
              </button>
              <AudioTrigger text={turn.partnerLineEn} locale={accent} label="Nghe đối phương" />
            </div>
          </div>

          <p lang="en" className="font-editorial text-[19px] sm:text-[20px] text-[var(--text-primary)] leading-relaxed">
            &ldquo;{turn.partnerLineEn}&rdquo;
          </p>

          {showPartnerVi && (
            <p className="text-[13px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)] leading-relaxed">
              {turn.partnerLineVi}
            </p>
          )}
        </section>

        {/* Your Turn Mission + Trap Warning + Live Speech Coach */}
        <section className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
              LƯỢT CỦA BẠN · PHẢN XẠ NÓI
            </span>
            <Badge tone={usedInTurn === turn.targetPhrases.length ? 'success' : 'accent'}>
              Đã dùng {usedInTurn}/{turn.targetPhrases.length} cụm
            </Badge>
          </div>

          <p className="text-[14px] font-medium text-[var(--text-primary)] leading-relaxed">
            {turn.userGoalVi}
          </p>

          {/* Literal Translation Warning */}
          <div className="p-3 rounded-[8px] bg-[var(--semantic-warning-tint)] text-[var(--semantic-warning)] text-[12.5px] leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <div>
                <strong>Tránh dịch từng chữ:</strong>{' '}
                <span lang="en" className="line-through opacity-85">
                  &ldquo;{turn.avoidLiteralEn}&rdquo;
                </span>
              </div>
              <div className="mt-0.5">{turn.avoidWhyVi}</div>
            </div>
          </div>

          {/* Target Phrases Checklist */}
          <div className="space-y-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)] block">
              Cụm từ tự nhiên nên lồng vào câu trả lời:
            </span>
            <div className="flex flex-wrap gap-2">
              {turn.targetPhrases.map((phrase) => {
                const checked = Boolean(checkedPhrases[`${turn.id}:${phrase}`]);
                return (
                  <button
                    key={phrase}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => togglePhrase(phrase)}
                    className={cn(
                      'min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] border text-[12.5px] font-medium transition-colors cursor-pointer',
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
            key={turn.id}
            label="Thu âm câu trả lời của bạn"
            locale={accent}
            targetPhrases={turn.targetPhrases}
            onPhraseMatched={(phrase) => {
              const key = `${turn.id}:${phrase}`;
              setCheckedPhrases((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
            }}
          />

          {/* Native Model Reply Reveal */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowModel((v) => !v)}
              className="min-h-[36px] inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{showModel ? 'Ẩn câu mẫu chuẩn bản xứ' : 'Xem & Nghe câu trả lời chuẩn bản xứ'}</span>
              {showModel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showModel && (
              <div className="mt-2.5 p-3.5 sm:p-4 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-meta text-[11px] font-semibold text-[var(--semantic-success)]">
                    CÂU TRẢ LỜI CHUẨN BẢN XỨ
                  </span>
                  <AudioTrigger text={turn.modelReplyEn} locale={accent} label="Nghe câu mẫu" />
                </div>
                <p lang="en" className="font-editorial text-[16.5px] text-[var(--text-primary)] leading-relaxed">
                  &ldquo;{turn.modelReplyEn}&rdquo;
                </p>
                <p className="text-[12.5px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                  {turn.modelReplyVi}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Survival Tip + Turn Navigation */}
        <div className="p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start gap-2 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
          <Lightbulb className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
          <span>
            <strong className="text-[var(--text-primary)]">Mẹo thực chiến:</strong> {scenario.survivalTipVi}
          </span>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={turnIdx === 0}
            onClick={() => setTurnIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lượt trước</span>
          </Button>

          {!isLastTurn ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setTurnIdx((i) => Math.min(scenario.turns.length - 1, i + 1))}
            >
              <span>Lượt tiếp theo ({turnIdx + 2}/{scenario.turns.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setCompletedScenarios((prev) => ({ ...prev, [scenario.id]: true }));
                setScenarioId(nextScenario.id);
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Hoàn tất & Sang {nextScenario.code}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
          </>
        )}
      </article>
    </div>
  );
}
