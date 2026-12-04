import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Play,
  Plus,
  Search,
  Trash2,
  Video,
} from 'lucide-react';
import {
  ENGLISH_MEDIA_CATALOG,
  getYoutubeThumbnail,
  isValidPublicImageUrl,
  parsePublicMediaUrl,
  type CustomSavedMedia,
  type MediaCategory,
} from '@langs/english/data/mediaResources';
import { EnglishMediaCard } from '@langs/english/components/EnglishMediaCard';
import { useAppStore } from '@core/stores/useAppStore';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';
import { cn } from '@shared/cn';

const CUSTOM_MEDIA_STORAGE_KEY = 'nl:v1:en-custom-media';

function loadSavedCustomMedia(): CustomSavedMedia[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_MEDIA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CustomSavedMedia[]) : [];
  } catch {
    return [];
  }
}

export function EnglishVideoHub() {
  const setQuickLookupOpen = useAppStore((s) => s.setQuickLookupOpen);

  const [category, setCategory] = useState<'all' | MediaCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(ENGLISH_MEDIA_CATALOG[0].id);

  // Custom public link embedder state
  const [customUrl, setCustomUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customPoster, setCustomPoster] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);
  const [savedMedia, setSavedMedia] = useState<CustomSavedMedia[]>(() => loadSavedCustomMedia());
  const [activeCustomId, setActiveCustomId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_MEDIA_STORAGE_KEY, JSON.stringify(savedMedia));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedMedia]);

  const filteredCatalog = useMemo(() => {
    if (category === 'all') return ENGLISH_MEDIA_CATALOG;
    return ENGLISH_MEDIA_CATALOG.filter((m) => m.category === category);
  }, [category]);

  const activeCurated = useMemo(
    () => ENGLISH_MEDIA_CATALOG.find((m) => m.id === selectedId) ?? ENGLISH_MEDIA_CATALOG[0],
    [selectedId]
  );

  const activeCustom = useMemo(
    () => (activeCustomId ? savedMedia.find((m) => m.id === activeCustomId) ?? null : null),
    [activeCustomId, savedMedia]
  );

  const activeCustomParsed = useMemo(
    () => (activeCustom ? parsePublicMediaUrl(activeCustom.url) : null),
    [activeCustom]
  );

  const handleAddCustomMedia = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomError(null);

    const parsed = parsePublicMediaUrl(customUrl);
    if (!parsed) {
      setCustomError(
        'Link chưa hợp lệ. Hãy dán link YouTube (youtube.com/watch?v=..., youtu.be/..., Shorts), Vimeo, hoặc link video công khai .mp4/.webm (https://...).'
      );
      return;
    }

    const posterClean = customPoster.trim();
    if (posterClean && !isValidPublicImageUrl(posterClean)) {
      setCustomError('Link hình ảnh bìa phải bắt đầu bằng https:// hoặc http://.');
      return;
    }

    const item: CustomSavedMedia = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim() || (parsed.kind === 'youtube' ? `Video YouTube (${parsed.videoId})` : 'Video học Tiếng Anh'),
      url: customUrl.trim(),
      posterUrl: posterClean || parsed.thumbnailUrl,
      notes: '',
      addedAt: new Date().toISOString().slice(0, 10),
    };

    setSavedMedia((prev) => [item, ...prev]);
    setActiveCustomId(item.id);
    setCustomUrl('');
    setCustomTitle('');
    setCustomPoster('');
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setSavedMedia((prev) => prev.map((m) => (m.id === id ? { ...m, notes } : m)));
  };

  const handleDeleteCustom = (id: string) => {
    setSavedMedia((prev) => prev.filter((m) => m.id !== id));
    if (activeCustomId === id) {
      setActiveCustomId(null);
    }
  };

  return (
    <div className="editorial-card-fade space-y-6">
      {/* Custom YouTube / Public Video & Image Embedder */}
      <section
        aria-label="Nhúng link YouTube hoặc video công khai của bạn"
        className="p-4 sm:p-5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-tint)]/30 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <h2 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Nhúng Link YouTube / Video &amp; Hình Ảnh Công Khai Của Bạn
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setQuickLookupOpen(true)}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tra từ nhanh khi xem (Ctrl+K)</span>
          </button>
        </div>

        <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
          Dán bất kỳ link <strong>YouTube</strong> (video thường, <code>youtu.be</code>, Shorts), <strong>Vimeo</strong> hoặc link <strong>.mp4/.webm</strong> công khai để xem trực tiếp ngay trong web, ghi chú từ mới và lưu vào danh sách cá nhân.
        </p>

        <form onSubmit={handleAddCustomMedia} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="Dán link YouTube / Vimeo / .mp4 (vd: https://www.youtube.com/watch?v=...)"
            aria-label="Link YouTube hoặc video công khai"
            className="sm:col-span-5 h-9 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Tiêu đề gợi nhớ (tùy chọn)"
            aria-label="Tiêu đề video tùy chọn"
            className="sm:col-span-3 h-9 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="url"
            value={customPoster}
            onChange={(e) => setCustomPoster(e.target.value)}
            placeholder="Link ảnh bìa https://... (tùy chọn)"
            aria-label="Link hình ảnh minh họa tùy chọn"
            className="sm:col-span-2 h-9 px-3 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <Button type="submit" variant="primary" size="sm" className="sm:col-span-2 h-9 justify-center">
            <Plus className="w-3.5 h-3.5" />
            <span>Nhúng &amp; Xem</span>
          </Button>
        </form>

        {customError && (
          <p className="text-[12px] text-[var(--semantic-danger)] font-medium">{customError}</p>
        )}

        {/* Saved Custom Media Chips */}
        {savedMedia.length > 0 && (
          <div className="pt-1 space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)] block">
              Danh sách video bạn đã lưu ({savedMedia.length}):
            </span>
            <div className="flex flex-wrap gap-2">
              {savedMedia.map((item) => {
                const isActive = activeCustomId === item.id;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      'inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-[7px] border text-[12px] transition-colors',
                      isActive
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveCustomId(item.id)}
                      className="inline-flex items-center gap-1.5 font-medium cursor-pointer max-w-[200px] truncate"
                    >
                      <Play className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(item.id)}
                      aria-label={`Xóa video ${item.title}`}
                      className={cn(
                        'p-1 rounded hover:bg-black/15 cursor-pointer',
                        isActive ? 'text-white/85' : 'text-[var(--text-tertiary)] hover:text-[var(--semantic-danger)]'
                      )}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Active Custom Embedded Video Player + Notes */}
      {activeCustom && activeCustomParsed && (
        <section
          aria-label={`Đang phát video cá nhân: ${activeCustom.title}`}
          className="rounded-[10px] border border-[var(--accent-primary)] bg-[var(--bg-surface)] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Badge tone="accent">Video của bạn</Badge>
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                {activeCustom.title}
              </h3>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={activeCustomParsed.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-primary)] hover:underline"
              >
                <span>Mở link gốc</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => setActiveCustomId(null)}
                className="text-[12px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Quay lại thư viện
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-8 relative aspect-video bg-[#111827]">
              {activeCustomParsed.kind === 'video' ? (
                <video
                  controls
                  poster={activeCustom.posterUrl}
                  src={activeCustomParsed.embedUrl}
                  className="w-full h-full object-contain"
                />
              ) : (
                <iframe
                  src={activeCustomParsed.embedUrl}
                  title={activeCustom.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              )}
            </div>
            <div className="md:col-span-4 p-4 border-t md:border-t-0 md:border-l border-[var(--border-subtle)] flex flex-col gap-2">
              <label
                htmlFor="custom-video-notes"
                className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]"
              >
                Ghi chú cụm từ hay khi xem:
              </label>
              <textarea
                id="custom-video-notes"
                value={activeCustom.notes ?? ''}
                onChange={(e) => handleUpdateNotes(activeCustom.id, e.target.value)}
                placeholder="Ghi lại các câu nói tự nhiên, nối âm hoặc từ mới bạn nghe được..."
                rows={7}
                className="flex-1 w-full p-2.5 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] resize-none"
              />
              {activeCustom.posterUrl && (
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)] truncate">
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Ảnh bìa đã gắn kèm</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Curated Video Player */}
      {!activeCustom && <EnglishMediaCard key={activeCurated.id} media={activeCurated} />}

      {/* Curated 12-Video Library Grid */}
      <section aria-label="Thư viện 12 Video Tiếng Anh Tuyển Chọn" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-[var(--accent-primary)]" />
            <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Thư viện Video Tuyển Chọn theo 12 Unit ({filteredCatalog.length} video)
            </h3>
          </div>
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: 'Tất cả (12)' },
                { id: 'science', label: 'Khoa học · 10 Vạn Câu Hỏi' },
                { id: 'pronunciation', label: 'Phát âm & Nối âm' },
                { id: 'thinking', label: 'Tư duy & Phản biện' },
                { id: 'life', label: 'Đời sống' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={cn(
                  'px-2.5 py-1 rounded-[6px] border text-[11.5px] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap',
                  category === c.id
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredCatalog.map((item) => {
            const active = !activeCustom && item.id === activeCurated.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveCustomId(null);
                  setSelectedId(item.id);
                }}
                className={cn(
                  'group rounded-[10px] border overflow-hidden text-left transition-colors cursor-pointer flex flex-col bg-[var(--bg-surface)]',
                  active
                    ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]/30'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                )}
              >
                <div
                  className="relative aspect-video overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${item.accentPalette[0]} 0%, ${item.accentPalette[1]} 100%)`,
                  }}
                >
                  <img
                    src={getYoutubeThumbnail(item.youtubeId)}
                    alt={item.titleEn}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-95 group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] bg-black/70 text-white font-mono-meta text-[10px] font-semibold">
                    {item.channel} · {item.levelCode}
                  </span>
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-[4px] bg-black/75 text-white font-mono-meta text-[10px]">
                    {item.durationLabel}
                  </span>
                </div>

                <div className="p-3 space-y-1 flex-1">
                  <div className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 group-hover:text-[var(--accent-primary)]">
                    {item.titleVi}
                  </div>
                  <div lang="en" className="text-[11.5px] text-[var(--text-tertiary)] line-clamp-1">
                    {item.titleEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
