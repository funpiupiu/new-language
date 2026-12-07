import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDownAZ,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Flame,
  FolderPlus,
  Loader2,
  PenLine,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { AppShell } from '@app/shell/AppShell';
import { StudyToolbarControls } from '@app/shell/StudyToolbarControls';
import { DEFAULT_CUSTOM_DECKS_EN, useAppStore } from '@core/stores/useAppStore';
import { DictionaryActivePracticeModal } from '@langs/english/components/DictionaryActivePracticeModal';
import { ENGLISH_VOCAB_MAP } from '@langs/english/data/vocab';
import {
  CEFR_SHARD_LEVELS,
  loadAllEnglishLexiconForSearch,
  loadLexiconMeta,
  loadLexiconShard,
  loadPhrasalVerbs,
  type CefrShardLevel,
  type LexiconMeta,
  type PhrasalVerbDataset,
} from '@langs/english/data/loader';
import type { EnglishVocabEntry } from '@core/domain/types';
import { StressPatternBar } from '@langs/english/components/MorphemeBox';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { EmptyState } from '@ds/patterns/EmptyState';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

type ScopeTab = 'ALL' | CefrShardLevel | 'PHRASAL' | 'SAVED' | 'DECKS';
type PriorityFilter = 'all' | 'ngsl_spoken' | 'ngsl' | 'nawl' | 'bsl' | 'tsl' | 'curated';
type PosFilter = 'all' | 'noun' | 'verb' | 'adjective' | 'adverb';
type SortMode = 'alpha' | 'freq';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const CURATED_FALLBACK: EnglishVocabEntry[] = Object.values(ENGLISH_VOCAB_MAP);

export function EnglishDictionaryView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const accent = useAppStore((s) => s.data.prefsByLang.en.englishAccent ?? 'en-US');
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const customDecks = useAppStore((s) => s.data.customDecksEn ?? DEFAULT_CUSTOM_DECKS_EN);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const saveMultipleVocabToSrs = useAppStore((s) => s.saveMultipleVocabToSrs);
  const createCustomDeckEn = useAppStore((s) => s.createCustomDeckEn);
  const deleteCustomDeckEn = useAppStore((s) => s.deleteCustomDeckEn);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  const [scope, setScope] = useState<ScopeTab>('ALL');
  const [selectedDeckId, setSelectedDeckId] = useState<string>('ALL_DECKS');
  const [newDeckName, setNewDeckName] = useState('');
  const [practiceEntry, setPracticeEntry] = useState<EnglishVocabEntry | null>(null);
  const [letter, setLetter] = useState<string>('ALL');
  const [priority, setPriority] = useState<PriorityFilter>('all');
  const [posFilter, setPosFilter] = useState<PosFilter>('all');
  const [activeParticle, setActiveParticle] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('alpha');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(50);

  const [meta, setMeta] = useState<LexiconMeta | null>(null);
  const [phrasalDataset, setPhrasalDataset] = useState<PhrasalVerbDataset | null>(null);
  const [items, setItems] = useState<EnglishVocabEntry[]>(CURATED_FALLBACK);
  const [loading, setLoading] = useState(false);

  const savedIds = useMemo(() => new Set(srsCards.map((c) => c.vocabId)), [srsCards]);
  const allDeckVocabIds = useMemo(() => {
    const set = new Set<string>();
    for (const d of customDecks) {
      for (const id of d.vocabIds) set.add(id);
    }
    return set;
  }, [customDecks]);

  // Support deep-link ?practice=<vocabId> from Daily 10-Min Mission on Bàn học
  const practiceParam = searchParams.get('practice');
  useEffect(() => {
    if (!practiceParam) return;
    const direct = ENGLISH_VOCAB_MAP[practiceParam];
    if (direct) {
      setPracticeEntry(direct);
      return;
    }
    let active = true;
    void loadAllEnglishLexiconForSearch().then((all) => {
      if (!active) return;
      const found = all.find((w) => w.id === practiceParam);
      if (found) setPracticeEntry(found);
    });
    return () => {
      active = false;
    };
  }, [practiceParam]);

  useEffect(() => {
    let active = true;
    void loadLexiconMeta().then((m) => {
      if (active && m) setMeta(m);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLimit(50);

    const run = async () => {
      try {
        if (scope === 'ALL' || scope === 'SAVED' || scope === 'DECKS') {
          const all = await loadAllEnglishLexiconForSearch();
          if (active) setItems(all.length > 0 ? all : CURATED_FALLBACK);
        } else if (scope === 'PHRASAL') {
          const dataset = await loadPhrasalVerbs();
          if (active) {
            setPhrasalDataset(dataset);
            setItems(dataset?.items ?? []);
          }
        } else {
          const shard = await loadLexiconShard(scope);
          if (active) setItems(shard);
        }
      } catch {
        if (active) {
          setItems(scope === 'ALL' || scope === 'SAVED' ? CURATED_FALLBACK : []);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [scope]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (scope === 'SAVED' && !savedIds.has(item.id)) return false;

      if (scope === 'DECKS') {
        if (selectedDeckId === 'ALL_DECKS') {
          if (!allDeckVocabIds.has(item.id)) return false;
        } else {
          const deck = customDecks.find((d) => d.id === selectedDeckId);
          if (!deck || !deck.vocabIds.includes(item.id)) return false;
        }
      }

      if (scope === 'PHRASAL' && activeParticle !== 'all') {
        const p = (item as EnglishVocabEntry & { particle?: string }).particle;
        if (p !== activeParticle) return false;
      }

      if (letter !== 'ALL') {
        if (!item.word.toLowerCase().startsWith(letter.toLowerCase())) return false;
      }

      if (scope !== 'PHRASAL') {
        if (priority === 'ngsl_spoken' && !item.isNgslSpoken) return false;
        if (priority === 'ngsl' && !item.isNgsl) return false;
        if (priority === 'nawl' && !item.isNawl) return false;
        if (priority === 'bsl' && !item.isBsl) return false;
        if (priority === 'tsl' && !item.isTsl) return false;
        if (priority === 'curated' && item.source !== 'curated') return false;

        if (posFilter !== 'all') {
          const pos = (item.partOfSpeech ?? '').toLowerCase();
          if (!pos.includes(posFilter)) return false;
        }
      }

      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaningVi.toLowerCase().includes(q) ||
        (item.exampleEn && item.exampleEn.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortMode === 'alpha') {
      sorted.sort((a, b) => a.word.localeCompare(b.word));
    } else {
      sorted.sort((a, b) => {
        const rankA = a.ngslSpokenRank ?? a.ngslRank ?? a.nawlRank ?? (a.source === 'curated' ? 5000 : 99999);
        const rankB = b.ngslSpokenRank ?? b.ngslRank ?? b.nawlRank ?? (b.source === 'curated' ? 5000 : 99999);
        if (rankA !== rankB) return rankA - rankB;
        return a.word.localeCompare(b.word);
      });
    }
    return sorted;
  }, [items, scope, savedIds, customDecks, selectedDeckId, allDeckVocabIds, activeParticle, letter, priority, posFilter, query, sortMode]);

  const visibleItems = filteredItems.slice(0, limit);
  const unsavedTop10 = useMemo(
    () => filteredItems.filter((i) => !savedIds.has(i.id)).slice(0, 10),
    [filteredItems, savedIds]
  );

  const hasActiveFilters =
    letter !== 'ALL' || priority !== 'all' || posFilter !== 'all' || activeParticle !== 'all' || query.trim() !== '';

  return (
    <AppShell
      breadcrumb="Từ điển Tiếng Anh"
      topbarControls={<StudyToolbarControls audioOnly />}
    >
      <div className="mx-auto max-w-[960px] px-3.5 py-5 sm:px-5 lg:px-10 lg:py-10 space-y-6">
        {/* Stacked Editorial Header (never crushes beside 240px sidebar) */}
        <header className="pb-5 border-b border-[var(--border-subtle)] flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">Từ điển Anh–Việt Thông minh</Badge>
            <Badge tone="outline">
              {typeof meta?.totalWords === 'number'
                ? `${meta.totalWords.toLocaleString('vi-VN')} từ CEFR A1–C2`
                : '8.648 từ CEFR A1–C2'}
            </Badge>
            <Badge tone="outline">1.658 Phrasal Verbs</Badge>
            <Badge tone="success">{srsCards.length} từ đã lưu SRS</Badge>
          </div>
          <h1 className="font-editorial text-[26px] sm:text-[32px] font-medium text-[var(--text-primary)] leading-tight">
            Từ điển Tiếng Anh · Tra cứu A–Z, IPA &amp; Cụm Động Từ
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] max-w-[680px] leading-relaxed">
            Duyệt kho từ vựng theo bảng chữ cái A–Z, cấp độ CEFR, tần suất giao tiếp NGSL/NAWL hoặc nhóm Phrasal Verbs. Chạm vào bất kỳ mục từ nào để mở bảng giải phẫu chi tiết và lưu 1 chạm vào hàng đợi SRS.
          </p>
        </header>

        {/* Scope Tabs + Search + Filters Panel */}
        <section
          aria-label="Bộ lọc Từ điển Tiếng Anh"
          className="p-4 sm:p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
        >
          {/* Scope Tabs */}
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1">
            {(
              [
                {
                  id: 'ALL',
                  label: `Tất cả A1–C2${typeof meta?.totalWords === 'number' ? ` (${meta.totalWords.toLocaleString('vi-VN')})` : ''}`,
                },
                ...CEFR_SHARD_LEVELS.map((lvl) => ({
                  id: lvl,
                  label: `${lvl}${typeof meta?.levels?.[lvl] === 'number' ? ` (${meta.levels[lvl].toLocaleString('vi-VN')})` : ''}`,
                })),
                { id: 'PHRASAL', label: `Phrasal Verbs (${phrasalDataset ? phrasalDataset.total.toLocaleString('vi-VN') : '1.658'})` },
                { id: 'SAVED', label: `Đã lưu SRS (${srsCards.length})` },
                { id: 'DECKS', label: `Bộ từ của tôi (${allDeckVocabIds.size})` },
              ] as Array<{ id: ScopeTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setScope(tab.id);
                  setActiveParticle('all');
                }}
                className={cn(
                  'min-h-[34px] px-3 py-1 rounded-[6px] border text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0',
                  scope === tab.id
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Personal Custom Decks Bar (when viewing Bộ từ của tôi) */}
          {scope === 'DECKS' && (
            <div className="p-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--text-primary)]">
                  <FolderPlus className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span>Bộ từ vựng cá nhân theo tình huống thực tế</span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const createdId = createCustomDeckEn(newDeckName);
                    if (createdId) {
                      setNewDeckName('');
                      setSelectedDeckId(createdId);
                    }
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={newDeckName}
                    onChange={(e) => setNewDeckName(e.target.value)}
                    placeholder="Tên bộ mới (vd: Phỏng vấn IT)..."
                    aria-label="Tên bộ từ cá nhân mới"
                    className="h-8 px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] w-[180px]"
                  />
                  <Button type="submit" variant="secondary" size="sm" disabled={!newDeckName.trim()}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tạo bộ</span>
                  </Button>
                </form>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDeckId('ALL_DECKS')}
                  className={cn(
                    'px-2.5 py-1 rounded-full border text-[12px] font-medium transition-colors cursor-pointer',
                    selectedDeckId === 'ALL_DECKS'
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  )}
                >
                  Tất cả bộ ({allDeckVocabIds.size})
                </button>
                {customDecks.map((deck) => (
                  <div key={deck.id} className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedDeckId(deck.id)}
                      className={cn(
                        'px-2.5 py-1 rounded-full border text-[12px] font-medium transition-colors cursor-pointer',
                        selectedDeckId === deck.id
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                      )}
                    >
                      {deck.name} ({deck.vocabIds.length})
                    </button>
                    {!deck.id.startsWith('deck_work') &&
                      !deck.id.startsWith('deck_daily') &&
                      !deck.id.startsWith('deck_travel') && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteCustomDeckEn(deck.id);
                            if (selectedDeckId === deck.id) setSelectedDeckId('ALL_DECKS');
                          }}
                          aria-label={`Xóa bộ ${deck.name}`}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--semantic-danger)] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                  </div>
                ))}
              </div>
              <p className="text-[11.5px] text-[var(--text-tertiary)]">
                Bấm nút <strong>Đặt câu</strong> ở bất kỳ mục từ nào trong từ điển để gắn vào bộ chủ đề riêng &amp; luyện đặt câu có AI chấm ngay.
              </p>
            </div>
          )}

          {/* Search Input + Sort Toggle */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(50);
                }}
                placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc ví dụ (vd: lucid, resilient, take off, quyết định)..."
                aria-label="Tìm trong Từ điển Tiếng Anh"
                className="w-full h-10 pl-9 pr-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSortMode('alpha')}
                className={cn(
                  'inline-flex items-center gap-1.5 h-10 px-3 rounded-[7px] border text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                  sortMode === 'alpha'
                    ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                )}
              >
                <ArrowDownAZ className="w-3.5 h-3.5" />
                <span>A → Z</span>
              </button>
              <button
                type="button"
                onClick={() => setSortMode('freq')}
                className={cn(
                  'inline-flex items-center gap-1.5 h-10 px-3 rounded-[7px] border text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                  sortMode === 'freq'
                    ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                )}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Phổ biến</span>
              </button>
            </div>
          </div>

          {/* A-Z Alphabetical Index Bar */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)] block">
              Chỉ mục chữ cái A–Z:
            </span>
            <div
              role="group"
              aria-label="Lọc từ điển theo chữ cái đầu A đến Z"
              className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 pb-1"
            >
              <button
                type="button"
                onClick={() => {
                  setLetter('ALL');
                  setLimit(50);
                }}
                className={cn(
                  'min-h-[30px] px-2.5 rounded-[5px] border text-[11.5px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                  letter === 'ALL'
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                Tất cả
              </button>
              {ALPHABET.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setLetter(letter === ch ? 'ALL' : ch);
                    setLimit(50);
                  }}
                  className={cn(
                    'min-h-[30px] min-w-[30px] px-1.5 rounded-[5px] border font-mono-meta text-[12px] font-semibold transition-colors cursor-pointer shrink-0',
                    letter === ch
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                  )}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Filters: Priority + Part of Speech OR Spatial Particle Logic */}
          {scope === 'PHRASAL' && phrasalDataset ? (
            <div className="space-y-2 pt-1 border-t border-[var(--border-subtle)]">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => setActiveParticle('all')}
                  className={cn(
                    'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                    activeParticle === 'all'
                      ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  )}
                >
                  Tất cả tiểu từ ({phrasalDataset.total.toLocaleString('vi-VN')})
                </button>
                {phrasalDataset.particles.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveParticle(p.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                      activeParticle === p.id
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    )}
                  >
                    +{p.id} ({p.count})
                  </button>
                ))}
              </div>
              {activeParticle !== 'all' && (
                <div className="px-3 py-2 rounded-[6px] bg-[var(--accent-tint)] text-[12.5px] text-[var(--accent-primary)] leading-relaxed">
                  <strong>Logic không gian &ldquo;{activeParticle}&rdquo;:</strong>{' '}
                  {phrasalDataset.particles.find((p) => p.id === activeParticle)?.logicVi}
                </div>
              )}
            </div>
          ) : (
            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 pb-0.5">
                {(
                  [
                    { id: 'all', label: 'Mọi nhóm' },
                    { id: 'ngsl_spoken', label: 'Lõi Nói NGSL-S' },
                    { id: 'ngsl', label: 'NGSL Đời sống' },
                    { id: 'nawl', label: 'NAWL Học thuật' },
                    { id: 'bsl', label: 'BSL Kinh doanh' },
                    { id: 'tsl', label: 'TSL Công nghệ' },
                    { id: 'curated', label: 'Biên soạn sâu' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setPriority(f.id);
                      setLimit(50);
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-[5px] border text-[11.5px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                      priority === f.id
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 shrink-0">
                {(
                  [
                    { id: 'all', label: 'Mọi từ loại' },
                    { id: 'noun', label: 'Danh từ' },
                    { id: 'verb', label: 'Động từ' },
                    { id: 'adjective', label: 'Tính từ' },
                    { id: 'adverb', label: 'Trạng từ' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPosFilter(p.id);
                      setLimit(50);
                    }}
                    className={cn(
                      'px-2 py-1 rounded-[5px] border text-[11px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                      posFilter === p.id
                        ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Results Meta & Batch Save Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Đang hiển thị{' '}
              <strong className="text-[var(--text-primary)]">
                {visibleItems.length.toLocaleString('vi-VN')}
              </strong>{' '}
              / {filteredItems.length.toLocaleString('vi-VN')} mục từ
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setLetter('ALL');
                  setPriority('all');
                  setPosFilter('all');
                  setActiveParticle('all');
                  setQuery('');
                }}
                className="inline-flex items-center gap-1 text-[12px] text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Xóa bộ lọc</span>
              </button>
            )}
          </div>

          {unsavedTop10.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => saveMultipleVocabToSrs(unsavedTop10.map((i) => i.id), 'en')}
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>Lưu nhanh {unsavedTop10.length} từ đầu vào SRS</span>
            </Button>
          )}
        </div>

        {/* Dictionary Entries List */}
        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-14 text-[13.5px] text-[var(--text-secondary)]">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
            <span>Đang nạp kho từ điển Tiếng Anh...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            glyph="∅"
            title="Không tìm thấy mục từ phù hợp."
            description="Thử chọn chữ cái khác, xóa từ khóa tìm kiếm hoặc chuyển sang tab Tất cả A1–C2."
          />
        ) : (
          <div className="space-y-4">
            <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              {visibleItems.map((item) => {
                const isSaved = savedIds.has(item.id);
                const primaryIpa = accent === 'en-GB' && item.ipaUk ? item.ipaUk : item.ipaUs;
                return (
                  <div
                    key={item.id}
                    onClick={() => inspectVocab(item.id)}
                    className="p-3.5 sm:px-5 sm:py-4 hover:bg-[var(--bg-canvas)]/75 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span
                          lang="en"
                          className="font-editorial text-[20px] font-medium text-[var(--text-primary)] leading-tight"
                        >
                          {item.word}
                        </span>
                        {primaryIpa && (
                          <span className="font-pinyin text-[12.5px] text-[var(--accent-primary)]">
                            {primaryIpa}
                          </span>
                        )}
                        {item.ipaUk && item.ipaUs && item.ipaUk !== item.ipaUs && (
                          <span className="hidden md:inline font-pinyin text-[11.5px] text-[var(--text-tertiary)]">
                            · {accent === 'en-GB' ? `US ${item.ipaUs}` : `UK ${item.ipaUk}`}
                          </span>
                        )}
                        {item.partOfSpeech && (
                          <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                            {item.partOfSpeech}
                          </span>
                        )}
                        <Badge tone="outline">{item.levelCode}</Badge>
                        {item.isNgslSpoken && <Badge tone="accent">NGSL-S</Badge>}
                        {!item.isNgslSpoken && item.isNgsl && <Badge tone="accent">NGSL</Badge>}
                        {item.isNawl && <Badge tone="outline">NAWL</Badge>}
                        {item.isBsl && <Badge tone="neutral">BSL</Badge>}
                        {item.isTsl && <Badge tone="neutral">TSL</Badge>}
                        {item.source === 'curated' && <Badge tone="success">Sâu</Badge>}
                      </div>

                      {item.meaningVi && (
                        <p className="text-[13.5px] text-[var(--text-primary)] leading-snug line-clamp-2">
                          {item.meaningVi}
                        </p>
                      )}

                      {item.exampleEn && (
                        <div className="pt-0.5 space-y-0.5">
                          <p lang="en" className="text-[12.5px] text-[var(--text-secondary)] italic leading-relaxed">
                            &ldquo;{item.exampleEn}&rdquo;
                          </p>
                          {item.exampleVi && (
                            <p className="text-[12px] text-[var(--text-tertiary)] leading-snug">
                              {item.exampleVi}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5 shrink-0 pt-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.syllables.length > 0 && (
                        <div className="hidden lg:block mr-1">
                          <StressPatternBar syllables={item.syllables} compact />
                        </div>
                      )}
                      <AudioTrigger text={item.word} locale={accent} compact />
                      <button
                        type="button"
                        onClick={() => setPracticeEntry(item)}
                        aria-label={`Luyện đặt câu với ${item.word}`}
                        className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[6px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/70 text-[12px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors cursor-pointer"
                      >
                        <PenLine className="w-3.5 h-3.5" />
                        <span>Đặt câu</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => inspectVocab(item.id)}
                        className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Chi tiết</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => saveVocabToSrs(item.id, 'en')}
                        aria-label={isSaved ? `Đã lưu ${item.word} vào SRS` : `Lưu ${item.word} vào SRS`}
                        className={cn(
                          'inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[6px] border text-[12px] font-medium transition-colors cursor-pointer',
                          isSaved
                            ? 'bg-[var(--semantic-success-tint)] border-[var(--semantic-success)]/40 text-[var(--semantic-success)]'
                            : 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white'
                        )}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.7} />
                            <span>Đã lưu</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.7} />
                            <span>Lưu SRS</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredItems.length > limit && (
              <div className="flex justify-center pt-1">
                <Button variant="secondary" size="sm" onClick={() => setLimit((n) => n + 50)}>
                  Xem thêm 50 mục từ ({(filteredItems.length - limit).toLocaleString('vi-VN')} còn lại)
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <DictionaryActivePracticeModal
        entry={practiceEntry}
        onClose={() => {
          setPracticeEntry(null);
          if (searchParams.has('practice')) {
            const next = new URLSearchParams(searchParams);
            next.delete('practice');
            setSearchParams(next, { replace: true });
          }
        }}
      />
    </AppShell>
  );
}
