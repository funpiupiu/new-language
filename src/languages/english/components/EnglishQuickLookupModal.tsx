import { useEffect, useMemo, useRef, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, BookOpen, Loader2, Search, X } from 'lucide-react';
import { useAppStore } from '@core/stores/useAppStore';
import { ENGLISH_VOCAB_MAP } from '@langs/english/data/vocab';
import {
  loadAllEnglishLexiconForSearch,
  searchEnglishLexicon,
} from '@langs/english/data/loader';
import type { EnglishVocabEntry } from '@core/domain/types';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';

interface EnglishQuickLookupModalProps {
  open: boolean;
  onClose: () => void;
}

const CURATED_INITIAL: EnglishVocabEntry[] = Object.values(ENGLISH_VOCAB_MAP);

export function EnglishQuickLookupModal({ open, onClose }: EnglishQuickLookupModalProps) {
  const accent = useAppStore((s) => s.data.prefsByLang.en.englishAccent ?? 'en-US');
  const srsCards = useAppStore((s) => s.data.srsByLang.en);
  const saveVocabToSrs = useAppStore((s) => s.saveVocabToSrs);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<EnglishVocabEntry[]>(CURATED_INITIAL);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    void loadAllEnglishLexiconForSearch()
      .then((all) => {
        if (active && all.length > 0) {
          setEntries(all);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const savedIds = useMemo(() => new Set(srsCards.map((c) => c.vocabId)), [srsCards]);
  const results = useMemo(() => searchEnglishLexicon(entries, query, 24), [entries, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tra nhanh Từ điển Tiếng Anh"
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 pt-[6vh] sm:pt-[10vh]"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-[660px] max-h-[84dvh] flex flex-col rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <Search className="w-4 h-4 text-[var(--accent-primary)] shrink-0" strokeWidth={1.8} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tra nhanh 8.648 từ CEFR & 1.658 Phrasal Verbs (Anh hoặc Việt)..."
            aria-label="Ô tìm kiếm từ điển Tiếng Anh"
            className="flex-1 min-w-0 bg-transparent text-[14.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
          />
          {loading && <Loader2 className="w-4 h-4 animate-spin text-[var(--text-tertiary)] shrink-0" />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tra cứu nhanh"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Strip */}
        <div className="px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--text-tertiary)]">
          <span>
            {query.trim()
              ? `Hiển thị ${results.length} kết quả khớp trong ${entries.length.toLocaleString('vi-VN')} mục từ`
              : `Đang sẵn sàng ${entries.length.toLocaleString('vi-VN')} mục từ CEFR A1–C2 & Phrasal Verbs`}
          </span>
          <span className="font-mono-meta hidden sm:inline">Esc để đóng · Giọng {accent === 'en-GB' ? 'UK' : 'US'}</span>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {results.length === 0 ? (
            <div className="p-8 text-center space-y-1.5">
              <p className="text-[14px] font-medium text-[var(--text-primary)]">
                Không tìm thấy mục từ khớp với &ldquo;{query}&rdquo;.
              </p>
              <p className="text-[12.5px] text-[var(--text-tertiary)]">
                Thử gõ dạng nguyên mẫu (ví dụ: decision, mitigate, take off) hoặc nghĩa tiếng Việt ngắn hơn.
              </p>
            </div>
          ) : (
            results.map((entry) => {
              const isSaved = savedIds.has(entry.id);
              return (
                <div
                  key={entry.id}
                  className="p-3.5 sm:px-4 hover:bg-[var(--bg-canvas)]/70 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span lang="en" className="font-editorial text-[19px] font-medium text-[var(--text-primary)] leading-tight">
                        {entry.word}
                      </span>
                      {(entry.ipaUs || entry.ipaUk) && (
                        <span className="font-pinyin text-[12px] text-[var(--text-tertiary)]">
                          {accent === 'en-GB' && entry.ipaUk ? entry.ipaUk : entry.ipaUs}
                        </span>
                      )}
                      <Badge tone="outline">{entry.levelCode}</Badge>
                      {entry.isNgsl && <Badge tone="accent">NGSL</Badge>}
                      {entry.partOfSpeech && (
                        <span className="text-[11px] uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                          {entry.partOfSpeech}
                        </span>
                      )}
                    </div>

                    <p className="text-[13.5px] text-[var(--text-primary)] leading-snug">
                      {entry.meaningVi}
                    </p>

                    {entry.exampleEn && (
                      <p lang="en" className="text-[12px] text-[var(--text-secondary)] italic leading-relaxed">
                        &ldquo;{entry.exampleEn}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    <AudioTrigger text={entry.word} locale={accent} compact />
                    <button
                      type="button"
                      onClick={() => {
                        inspectVocab(entry.id);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Giải phẫu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => saveVocabToSrs(entry.id, 'en')}
                      className={
                        isSaved
                          ? 'inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[6px] border border-[var(--semantic-success)] bg-[var(--semantic-success-tint)] text-[12px] font-medium text-[var(--semantic-success)] cursor-pointer'
                          : 'inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[6px] border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[12px] font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors cursor-pointer'
                      }
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          <span>Đã lưu</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          <span>Lưu SRS</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
