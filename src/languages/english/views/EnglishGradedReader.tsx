import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Headphones,
  Info,
  Mic,
  Play,
  RotateCcw,
  Search,
  Square,
  Video,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { useAppStore } from '@core/stores/useAppStore';
import { speechService } from '@core/speech/speechService';
import { ENGLISH_GRADED_TEXTS } from '@langs/english/data/readings';
import {
  loadKnowledgeDomain,
  loadKnowledgeIndex,
  loadScienceReadingsA2B1,
  loadScienceReadingsB1B2,
  type KnowledgeIndex,
} from '@langs/english/data/loader';
import type { EnglishGradedText } from '@core/domain/types';
import { EnglishWordToken } from '@langs/english/components/EnglishWordToken';
import { EnglishMediaCard } from '@langs/english/components/EnglishMediaCard';
import { EnglishVideoHub } from '@langs/english/components/EnglishVideoHub';
import { ENGLISH_MEDIA_CATALOG, getMediaForReading } from '@langs/english/data/mediaResources';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { VoiceRecorder } from '@ds/patterns/VoiceRecorder';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

const EMPTY_READ_MAP: Record<string, number> = {};

export function EnglishGradedReader() {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefs = useAppStore((s) => s.data.prefsByLang.en);
  const rawReadReadings = useAppStore((s) => s.data.readReadingsByLang?.en);
  const readReadings = rawReadReadings ?? EMPTY_READ_MAP;
  const recordReadingCompleted = useAppStore((s) => s.recordReadingCompleted);
  const inspectedVocabId = useAppStore((s) => s.inspectedVocabId);
  const inspectVocab = useAppStore((s) => s.inspectVocab);
  const setHanziFontMode = useAppStore((s) => s.setHanziFontMode);
  const setSpeechFallbackNotice = useAppStore((s) => s.setSpeechFallbackNotice);
  const accent = prefs.englishAccent ?? 'en-US';

  const modeParam = searchParams.get('mode');
  const [readerMode, setReaderMode] = useState<'reading' | 'video'>(() =>
    modeParam === 'video' ? 'video' : 'reading'
  );

  useEffect(() => {
    if (modeParam === 'video') {
      setReaderMode('video');
    } else if (modeParam === 'reading') {
      setReaderMode('reading');
    }
  }, [modeParam]);

  const [topicFilter, setTopicFilter] = useState<'all' | 'science' | 'editorial'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'A2' | 'B1' | 'B2' | 'C1'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [readerSearch, setReaderSearch] = useState('');
  const [blindListening, setBlindListening] = useState(false);
  const [mobileLibraryOpen, setMobileLibraryOpen] = useState(false);
  const [readAlongIdx, setReadAlongIdx] = useState<number | null>(null);
  const readAlongAbortRef = useRef<AbortController | null>(null);
  const [extraScienceTexts, setExtraScienceTexts] = useState<EnglishGradedText[]>([]);
  const [knowledgeIndex, setKnowledgeIndex] = useState<KnowledgeIndex | null>(null);
  const [activeDomainSlug, setActiveDomainSlug] = useState<string | null>(null);
  const [domainTexts, setDomainTexts] = useState<EnglishGradedText[]>([]);
  const [compAnswers, setCompAnswers] = useState<Record<string, number>>({});
  const [readElapsedSec, setReadElapsedSec] = useState(0);

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadScienceReadingsA2B1(),
      loadScienceReadingsB1B2(),
      loadKnowledgeIndex(),
    ]).then(([a2b1, b1b2, kIndex]) => {
      if (!active) return;
      setExtraScienceTexts([...a2b1, ...b1b2]);
      if (kIndex) setKnowledgeIndex(kIndex);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeDomainSlug) {
      setDomainTexts([]);
      return;
    }
    let active = true;
    void loadKnowledgeDomain(activeDomainSlug).then((items) => {
      if (active) {
        setDomainTexts(items);
        if (items[0]) {
          setSearchParams({ text: items[0].id });
          inspectVocab(null);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [activeDomainSlug]);

  const allTexts = useMemo(() => {
    const existingIds = new Set(ENGLISH_GRADED_TEXTS.map((t) => t.id));
    const base = [...ENGLISH_GRADED_TEXTS, ...extraScienceTexts.filter((t) => !existingIds.has(t.id))];
    if (activeDomainSlug && domainTexts.length > 0) {
      return domainTexts;
    }
    return base;
  }, [extraScienceTexts, activeDomainSlug, domainTexts]);

  const scienceCount = allTexts.filter((t) => t.topic === 'Khoa học Đời sống').length;
  const editorialCount = allTexts.length - scienceCount;

  const visibleTexts = useMemo(() => {
    const q = readerSearch.trim().toLowerCase();
    return allTexts.filter((t) => {
      if (topicFilter === 'science' && t.topic !== 'Khoa học Đời sống') return false;
      if (topicFilter === 'editorial' && t.topic === 'Khoa học Đời sống') return false;
      if (levelFilter !== 'all' && !t.levelCode.includes(levelFilter)) return false;
      const isRead = Boolean(readReadings[t.id]);
      if (statusFilter === 'read' && !isRead) return false;
      if (statusFilter === 'unread' && isRead) return false;
      if (!q) return true;
      return (
        t.titleEn.toLowerCase().includes(q) ||
        t.titleVi.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q)
      );
    });
  }, [allTexts, topicFilter, levelFilter, statusFilter, readerSearch, readReadings]);

  const selectedId = searchParams.get('text') ?? visibleTexts[0]?.id ?? allTexts[0].id;
  const activeText = useMemo(
    () => allTexts.find((t) => t.id === selectedId) ?? visibleTexts[0] ?? allTexts[0],
    [allTexts, selectedId, visibleTexts]
  );

  const fullEssayText = activeText.paragraphs.map((p) => p.fullText).join(' ');
  const readingMedia = useMemo(() => getMediaForReading(activeText.id), [activeText.id]);
  const isSerif = prefs.hanziFontMode !== 'sans';

  const retellPhrases = useMemo(() => {
    const phrases: string[] = [];
    for (const p of activeText.paragraphs) {
      for (const seg of p.segments) {
        if (seg.vocabId && !phrases.includes(seg.text)) {
          phrases.push(seg.text);
        }
      }
    }
    return phrases.slice(0, 4);
  }, [activeText]);

  const [retellSec, setRetellSec] = useState(60);
  const [retellRunning, setRetellRunning] = useState(false);
  const [retellChecked, setRetellChecked] = useState<Record<string, boolean>>({});

  const stopReadAlong = () => {
    readAlongAbortRef.current?.abort();
    readAlongAbortRef.current = null;
    speechService.stop();
    setReadAlongIdx(null);
  };

  const startReadAlong = async () => {
    if (readAlongIdx !== null) {
      stopReadAlong();
      return;
    }
    const controller = new AbortController();
    readAlongAbortRef.current = controller;
    for (let i = 0; i < activeText.paragraphs.length; i++) {
      if (controller.signal.aborted) break;
      setReadAlongIdx(i);
      const res = await speechService.speakAndWait(
        activeText.paragraphs[i].fullText,
        accent,
        prefs.audioRate,
        controller.signal
      );
      if (controller.signal.aborted) break;
      if (!res.ok && !res.aborted && res.fallbackMessage) {
        setSpeechFallbackNotice(res.fallbackMessage);
        break;
      }
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 1200);
        controller.signal.addEventListener(
          'abort',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
      });
    }
    if (!controller.signal.aborted) {
      setReadAlongIdx(null);
    }
  };

  useEffect(() => {
    stopReadAlong();
    setRetellSec(60);
    setRetellRunning(false);
    setRetellChecked({});
    setCompAnswers({});
    setReadElapsedSec(0);
  }, [activeText.id]);

  useEffect(() => () => stopReadAlong(), []);

  const activeVisibleIdx = visibleTexts.findIndex((t) => t.id === activeText.id);
  const prevArticle = activeVisibleIdx > 0 ? visibleTexts[activeVisibleIdx - 1] : null;
  const nextArticle =
    activeVisibleIdx >= 0 && activeVisibleIdx < visibleTexts.length - 1
      ? visibleTexts[activeVisibleIdx + 1]
      : null;

  const selectArticle = (id: string) => {
    stopReadAlong();
    setSearchParams({ text: id });
    inspectVocab(null);
    setMobileLibraryOpen(false);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  };

  // Track active reading seconds to compute real WPM
  useEffect(() => {
    if (blindListening) return;
    const id = window.setInterval(() => {
      setReadElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeText.id, blindListening]);

  const savedWpm = readReadings[activeText.id] ?? null;
  const liveWpm = readElapsedSec >= 5 ? Math.round((activeText.wordCount / readElapsedSec) * 60) : null;

  useEffect(() => {
    if (!retellRunning) return;
    if (retellSec <= 0) {
      setRetellRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setRetellSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [retellRunning, retellSec]);

  return (
    <AppShell
      breadcrumb={readerMode === 'video' ? 'Phòng đọc / Video & Nhúng YouTube' : `Phòng đọc / ${activeText.code}`}
      topbarControls={<StudyToolbarControls />}
    >
      <div className={cn('mx-auto px-3.5 py-5 sm:px-6 md:px-10 md:py-10', readerMode === 'video' ? 'max-w-[960px]' : 'max-w-[740px]')}>
        {/* Top Mode Switcher: Reading Library vs Live Video & Custom YouTube Embed */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-subtle)]">
          <div className="inline-flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
            <button
              type="button"
              onClick={() => {
                setReaderMode('reading');
                setSearchParams(activeText ? { text: activeText.id } : {});
              }}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold transition-colors cursor-pointer',
                readerMode === 'reading'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Bài đọc Phân tầng ({allTexts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopReadAlong();
                setReaderMode('video');
                setSearchParams({ mode: 'video' });
              }}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold transition-colors cursor-pointer',
                readerMode === 'video'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Video className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Video Trực tiếp &amp; Nhúng YouTube ({ENGLISH_MEDIA_CATALOG.length}+)</span>
            </button>
          </div>
        </div>

        {readerMode === 'video' ? (
          <EnglishVideoHub />
        ) : (
          <>
        {/* Topic Filter Pills */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 mb-3 pb-1">
          {(
            [
              { id: 'all', label: `Tất cả (${allTexts.length})` },
              { id: 'science', label: `Khoa học Đời sống · 10 Vạn Câu Hỏi Vì Sao (${scienceCount})` },
              { id: 'editorial', label: `Tư duy & Công việc (${editorialCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setActiveDomainSlug(null);
                setTopicFilter(f.id);
                const nextList =
                  f.id === 'science'
                    ? allTexts.filter((t) => t.topic === 'Khoa học Đời sống')
                    : f.id === 'editorial'
                      ? allTexts.filter((t) => t.topic !== 'Khoa học Đời sống')
                      : allTexts;
                if (nextList[0] && !nextList.some((t) => t.id === activeText.id)) {
                  setSearchParams({ text: nextList[0].id });
                  inspectVocab(null);
                }
              }}
              className={cn(
                'px-3 py-1.5 rounded-[6px] border text-[12px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                topicFilter === f.id
                  ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Multi-Domain Knowledge Library Selector (95 Simple Wiki Articles) */}
        {knowledgeIndex && (
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 mb-4 pb-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)] mr-1 shrink-0 whitespace-nowrap">
              Tri thức Đa ngành ({knowledgeIndex.totalArticles}):
            </span>
            {knowledgeIndex.domains.map((dom) => (
              <button
                key={dom.slug}
                type="button"
                onClick={() => {
                  setTopicFilter('all');
                  setActiveDomainSlug(activeDomainSlug === dom.slug ? null : dom.slug);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                  activeDomainSlug === dom.slug
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                {dom.labelVi} ({dom.count})
              </button>
            ))}
          </div>
        )}

        {/* Level + Status + Search Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={readerSearch}
              onChange={(e) => setReaderSearch(e.target.value)}
              placeholder={`Tìm trong ${allTexts.length} bài đọc (vd: rainbow, sleep, black hole, caffeine)...`}
              aria-label="Tìm bài đọc Tiếng Anh"
              className="w-full h-8 pl-8 pr-3 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {(['all', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={cn(
                  'px-2 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                  levelFilter === lvl
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                )}
              >
                {lvl === 'all' ? 'Mọi cấp' : lvl}
              </button>
            ))}
            {(['all', 'unread', 'read'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'px-2 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer',
                  statusFilter === st
                    ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                )}
              >
                {st === 'all' ? 'Tất cả' : st === 'unread' ? 'Chưa đọc' : `Đã đọc (${Object.keys(readReadings).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Compact Library Switcher Toggle */}
        <div className="sm:hidden mb-3">
          <button
            type="button"
            onClick={() => setMobileLibraryOpen((v) => !v)}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-2 text-[13px] font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              <span className="truncate">
                Chọn bài đọc ({visibleTexts.length} bài) · {activeText.code}
              </span>
            </span>
            {mobileLibraryOpen ? (
              <ChevronUp className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
            )}
          </button>
        </div>

        {/* Empty Search State */}
        {visibleTexts.length === 0 ? (
          <div className="mb-7 p-5 rounded-[10px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] text-center space-y-2.5">
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              Không tìm thấy bài đọc nào khớp với bộ lọc hiện tại.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setReaderSearch('');
                setLevelFilter('all');
                setStatusFilter('all');
                setTopicFilter('all');
                setActiveDomainSlug(null);
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xóa bộ lọc</span>
            </Button>
          </div>
        ) : (
          /* Compact Scrollable Library Switcher (never buries the essay) */
          <nav
            aria-label="Chọn bài luận Tiếng Anh"
            className={cn(
              'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-6 sm:mb-7 max-h-[212px] overflow-y-auto pr-1',
              mobileLibraryOpen ? 'grid' : 'hidden sm:grid'
            )}
          >
            {visibleTexts.map((item) => {
              const active = item.id === activeText.id;
              const isRead = Boolean(readReadings[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectArticle(item.id)}
                  className={cn(
                    'min-h-[44px] px-3 py-2 rounded-[8px] border text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between',
                    active
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <div className="flex items-baseline justify-between gap-1.5 min-w-0">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span
                        className={cn(
                          'font-mono-meta text-[10.5px] font-semibold shrink-0',
                          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'
                        )}
                      >
                        {item.code}
                      </span>
                      <span lang="en" className="text-[12.5px] font-medium leading-snug line-clamp-1">
                        {item.titleEn}
                      </span>
                    </div>
                    {isRead && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--semantic-success)] shrink-0" />
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-tertiary)]">
                    {item.knownCoveragePercent}% từ quen · {item.estimatedMinutes} phút
                  </div>
                </button>
              );
            })}
          </nav>
        )}

        {/* Oxford Editorial Essay Sheet */}
        <article className="editorial-card-fade rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-6 sm:px-6 sm:py-8 md:px-11 md:py-11">
          <header className="pb-6 sm:pb-7 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{activeText.levelCode}</Badge>
                <Badge tone="success">{activeText.knownCoveragePercent}% từ quen thuộc</Badge>
                <span className="text-[12px] text-[var(--text-tertiary)]">
                  {activeText.wordCount} từ · {activeText.estimatedMinutes} phút đọc
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlindListening((v) => !v)}
                  aria-pressed={blindListening}
                  className={cn(
                    'tactile-press inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-[6px] border text-[12px] font-medium transition-colors cursor-pointer',
                    blindListening
                      ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <Headphones className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>{blindListening ? 'Đang ẩn chữ' : 'Nghe trước'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void startReadAlong()}
                  className={cn(
                    'tactile-press inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-[6px] border text-[12px] font-medium transition-colors cursor-pointer',
                    readAlongIdx !== null
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  {readAlongIdx !== null ? (
                    <Square className="w-3 h-3 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{readAlongIdx !== null ? 'Dừng đọc đuổi' : 'Đọc đuổi từng đoạn'}</span>
                </button>
                <AudioTrigger text={fullEssayText} locale={accent} label="Nghe cả bài" />
              </div>
            </div>

            <h1 lang="en" className="font-editorial text-[28px] md:text-[32px] font-medium leading-[1.2] text-[var(--text-primary)]">
              {activeText.titleEn}
            </h1>
            <p className="text-[16px] text-[var(--text-secondary)] mt-2 font-medium">
              {activeText.titleVi}
            </p>
            <p className="mt-2.5 text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
              {activeText.introVi}
            </p>

            {/* Curated Visual & YouTube Video Match for this Reading */}
            {readingMedia && (
              <div className="mt-4">
                <EnglishMediaCard key={readingMedia.id} media={readingMedia} compact />
              </div>
            )}

            {/* Prose Style Switcher */}
            <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-[12px]">
              <span className="text-[var(--text-tertiary)]">
                Chạm vào từ gạch chân để mở giải phẫu IPA, Gốc từ & Collocations bên phải.
              </span>
              <div className="flex items-center gap-1 bg-[var(--bg-canvas)] p-0.5 rounded-[6px] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setHanziFontMode('serif')}
                  className={cn(
                    'px-2 py-1 rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer',
                    isSerif
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  Editorial Serif
                </button>
                <button
                  type="button"
                  onClick={() => setHanziFontMode('sans')}
                  className={cn(
                    'px-2 py-1 rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer',
                    !isSerif
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  Clean Sans
                </button>
              </div>
            </div>
          </header>

          {/* Essay Paragraphs (or Blind Listening Mode) */}
          {blindListening ? (
            <div className="editorial-card-fade my-8 p-7 rounded-[10px] border border-dashed border-[var(--accent-border)] bg-[var(--bg-canvas)] text-center space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] bg-[var(--accent-tint)] text-[var(--accent-primary)] mx-auto">
                <Headphones className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <div className="space-y-1.5 max-w-[440px] mx-auto">
                <h2 className="font-editorial text-[21px] font-medium text-[var(--text-primary)]">
                  Chế độ Luyện Nghe Chủ Động (Ẩn văn bản)
                </h2>
                <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                  Nghe trọn bài 1–2 lần bằng giọng US/UK (có thể hạ xuống 0.75× trên thanh công cụ) để tự hiểu hiện tượng khoa học trước khi mở văn bản đối chiếu.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <AudioTrigger text={fullEssayText} locale={accent} label="Phát toàn bài ngay" />
                <Button variant="secondary" size="sm" onClick={() => setBlindListening(false)}>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Hiện văn bản để đọc & tra từ</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-7 sm:py-8 space-y-7 sm:space-y-8">
              {activeText.paragraphs.map((paragraph, pIndex) => (
                <section
                  key={paragraph.id}
                  className={cn(
                    'space-y-3 rounded-[8px] transition-colors',
                    readAlongIdx === pIndex && 'p-3 -mx-3 bg-[var(--accent-tint)]/55 border border-[var(--accent-border)]'
                  )}
                >
                  <div className="flex items-start justify-between gap-3 sm:gap-4">
                    <div className="flex flex-wrap items-end gap-y-2.5 gap-x-1.5 flex-1">
                      {paragraph.segments.map((seg, sIdx) => (
                        <EnglishWordToken
                          key={`${paragraph.id}-${sIdx}-${seg.text}`}
                          segment={seg}
                          showIpa={prefs.showPinyin}
                          highlightCollocations={prefs.showToneColors}
                          fontScale={prefs.readingFontScale}
                          serifProse={isSerif}
                          selected={Boolean(seg.vocabId && inspectedVocabId === seg.vocabId)}
                          onInspect={(vocabId) =>
                            inspectVocab(vocabId, {
                              sentenceEn: paragraph.fullText,
                              sentenceVi: paragraph.translationVi,
                            })
                          }
                        />
                      ))}
                    </div>
                    <div className="pt-1 shrink-0">
                      <AudioTrigger
                        text={paragraph.fullText}
                        locale={accent}
                        label={`Đoạn ${pIndex + 1}`}
                        compact
                      />
                    </div>
                  </div>

                  {prefs.showTranslation && (
                    <p className="editorial-card-fade pl-3.5 border-l-2 border-[var(--accent-border)] text-[14.5px] text-[var(--text-secondary)] leading-relaxed">
                      {paragraph.translationVi}
                    </p>
                  )}
                </section>
              ))}

              {/* Reading Completion & WPM Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
                  <span className="font-mono-meta text-[12px] text-[var(--text-tertiary)]">
                    Thời gian đọc: {Math.floor(readElapsedSec / 60)}:{String(readElapsedSec % 60).padStart(2, '0')}
                  </span>
                  {liveWpm && (
                    <Badge tone="outline">~{liveWpm} WPM</Badge>
                  )}
                  {savedWpm && (
                    <Badge tone="success">Đã đọc · Tốt nhất {savedWpm} WPM</Badge>
                  )}
                </div>
                <Button
                  variant={savedWpm ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() =>
                    recordReadingCompleted(
                      activeText.id,
                      liveWpm ?? Math.round(activeText.wordCount / Math.max(1, activeText.estimatedMinutes))
                    )
                  }
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{savedWpm ? 'Cập nhật tốc độ WPM' : 'Đánh dấu Đã đọc & Lưu WPM'}</span>
                </Button>
              </div>
            </div>
          )}

          {/* Editorial Focus Notes + Comprehension Check + Read & Retell 60s Speaking Loop */}
          <footer className="pt-6 border-t border-[var(--border-subtle)] space-y-6">
            {activeText.comprehension && activeText.comprehension.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.7} />
                  <span>Kiểm tra Đọc hiểu Khoa học ({activeText.comprehension.length} câu)</span>
                </div>
                <div className="space-y-3">
                  {activeText.comprehension.map((q, qIdx) => {
                    const chosen = compAnswers[q.id];
                    const answered = chosen !== undefined;
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-[9px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2.5"
                      >
                        <div className="text-[13.5px] font-medium text-[var(--text-primary)] leading-snug">
                          {qIdx + 1}. {q.promptVi}
                        </div>
                        <div className="space-y-1.5">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = chosen === optIdx;
                            const isCorrect = optIdx === q.correctIndex;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setCompAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                className={cn(
                                  'w-full text-left px-3 py-2 rounded-[7px] border text-[13px] transition-colors cursor-pointer',
                                  !answered && 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]',
                                  answered && isCorrect && 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium',
                                  answered && isSelected && !isCorrect && 'bg-[var(--semantic-danger-tint)] border-[var(--semantic-danger)] text-[var(--semantic-danger)]',
                                  answered && !isSelected && !isCorrect && 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-tertiary)]'
                                )}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (
                          <p className="text-[12.5px] text-[var(--text-secondary)] pt-1.5 border-t border-[var(--border-subtle)] leading-relaxed">
                            <strong className="text-[var(--text-primary)]">Giải thích:</strong> {q.explanationVi}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {activeText.focusNotes.length > 0 && (
              <details open>
                <summary className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)] cursor-pointer select-none list-none">
                  <Info className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={1.7} />
                  <span>Ghi chú Collocations & Gốc từ trong bài</span>
                </summary>
                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeText.focusNotes.map((note) => (
                    <div
                      key={note.term}
                      className="p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                    >
                      <div className="text-[13px] font-semibold text-[var(--text-primary)]">{note.term}</div>
                      <p className="mt-1 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                        {note.noteVi}
                      </p>
                    </div>
                  ))}
                </div>
              </details>
            )}

            {/* Read & Retell 60s Active Speaking Module */}
            <section
              aria-label="Luyện nói Read and Retell"
              className="p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/45 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
                  <h2 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                    Luyện Nói sau khi đọc · Read & Retell (60s)
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-meta inline-flex items-center gap-1 px-2 py-1 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] font-semibold text-[var(--text-primary)]">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    00:{String(retellSec).padStart(2, '0')}
                  </span>
                  <Button
                    variant={retellRunning ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setRetellRunning((v) => !v)}
                  >
                    {retellRunning ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{retellRunning ? 'Dừng' : 'Bắt đầu'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setRetellRunning(false);
                      setRetellSec(60);
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                Rời mắt khỏi đoạn văn và tự tóm tắt lại ý chính của bài trong 60 giây bằng lời của bạn. Bấm đánh dấu các cụm từ dưới đây khi bạn đã dùng thành tiếng:
              </p>

              <div className="flex flex-wrap gap-2">
                {retellPhrases.map((phrase) => {
                  const checked = Boolean(retellChecked[phrase]);
                  return (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => setRetellChecked((prev) => ({ ...prev, [phrase]: !prev[phrase] }))}
                      lang="en"
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border text-[12.5px] transition-colors cursor-pointer',
                        checked
                          ? 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)] text-[var(--semantic-success)] font-medium'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-border)]'
                      )}
                    >
                      {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{phrase}</span>
                    </button>
                  );
                })}
              </div>

              <VoiceRecorder
                label="Thu âm bài tóm tắt 60 giây của bạn"
                locale={accent}
                targetPhrases={retellPhrases}
                onPhraseMatched={(phrase) =>
                  setRetellChecked((prev) => (prev[phrase] ? prev : { ...prev, [phrase]: true }))
                }
              />
            </section>

            {/* Prev / Next Article Navigation */}
            {(prevArticle || nextArticle) && (
              <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                {prevArticle ? (
                  <Button variant="secondary" size="sm" onClick={() => selectArticle(prevArticle.id)}>
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[140px] sm:max-w-[240px]">{prevArticle.code} · Bài trước</span>
                  </Button>
                ) : (
                  <span />
                )}
                {nextArticle && (
                  <Button variant="primary" size="sm" onClick={() => selectArticle(nextArticle.id)}>
                    <span className="truncate max-w-[140px] sm:max-w-[240px]">Bài tiếp · {nextArticle.code}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            )}
          </footer>
        </article>
          </>
        )}
      </div>
    </AppShell>
  );
}
