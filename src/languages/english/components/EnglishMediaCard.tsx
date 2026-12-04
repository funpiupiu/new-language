import { useState } from 'react';
import { ExternalLink, Headphones, Play, Sparkles, Video, X } from 'lucide-react';
import {
  getYoutubeEmbedUrl,
  getYoutubeThumbnail,
  type CuratedMediaItem,
} from '@langs/english/data/mediaResources';
import { Badge } from '@ds/primitives/Badge';
import { cn } from '@shared/cn';

interface EnglishMediaCardProps {
  media: CuratedMediaItem;
  compact?: boolean;
  defaultExpanded?: boolean;
}

export function EnglishMediaCard({
  media,
  compact = false,
  defaultExpanded = false,
}: EnglishMediaCardProps) {
  const [playing, setPlaying] = useState(defaultExpanded);
  const [thumbFailed, setThumbFailed] = useState(false);

  const watchUrl = `https://www.youtube.com/watch?v=${media.youtubeId}`;
  const embedUrl = `${getYoutubeEmbedUrl(media.youtubeId)}${playing ? '&autoplay=1' : ''}`;
  const thumbUrl = getYoutubeThumbnail(media.youtubeId);

  return (
    <section
      aria-label={`Video học thực tế: ${media.titleVi}`}
      className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Video className="w-4 h-4 text-[var(--accent-primary)] shrink-0" strokeWidth={1.7} />
          <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
            Video &amp; Hình ảnh Thực tế
          </span>
          <Badge tone="outline">{media.channel}</Badge>
          <Badge tone="accent">{media.levelCode}</Badge>
          <span className="font-mono-meta text-[11px] text-[var(--text-tertiary)]">
            {media.accent === 'en-GB' ? 'UK' : 'US'} · {media.durationLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {playing && (
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Đóng trình phát</span>
            </button>
          )}
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent-primary)] hover:underline"
          >
            <span>Mở YouTube</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* 16:9 Visual Thumbnail or Live Embedded Video */}
      <div className={cn('grid grid-cols-1', !compact && 'md:grid-cols-12')}>
        <div className={cn('relative aspect-video bg-[#111827]', !compact && 'md:col-span-7')}>
          {playing ? (
            <iframe
              src={embedUrl}
              title={media.titleEn}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Phát video trực tiếp: ${media.titleEn}`}
              className="group relative w-full h-full block text-left cursor-pointer overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${media.accentPalette[0]} 0%, ${media.accentPalette[1]} 100%)`,
              }}
            >
              {!thumbFailed && (
                <img
                  src={thumbUrl}
                  alt={media.titleEn}
                  loading="lazy"
                  onError={() => setThumbFailed(true)}
                  className="w-full h-full object-cover opacity-90 group-hover:scale-[1.02] transition-transform duration-300"
                />
              )}

              {/* Subtle gradient scrim for legible caption */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />

              {/* Center Play Pill */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/95 text-[#111827] text-[13px] font-semibold shadow-lg group-hover:scale-105 transition-transform">
                  <Play className="w-4 h-4 fill-current text-[var(--accent-primary)]" />
                  <span>Xem video trực tiếp</span>
                </span>
              </div>

              {/* Bottom Caption */}
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                <div lang="en" className="font-editorial text-[16px] font-medium leading-snug line-clamp-1">
                  {media.titleEn}
                </div>
                <div className="text-[11.5px] text-white/85 line-clamp-1 mt-0.5">
                  {media.visualCaptionVi}
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Listening Focus & Key Expressions Side Panel */}
        <div
          className={cn(
            'p-4 flex flex-col justify-between gap-3 bg-[var(--bg-surface)]',
            !compact && 'md:col-span-5 md:border-l md:border-[var(--border-subtle)]'
          )}
        >
          <div className="space-y-2.5">
            <div>
              <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)] leading-snug">
                {media.titleVi}
              </h3>
              <p lang="en" className="text-[12px] text-[var(--text-tertiary)] mt-0.5">
                {media.titleEn}
              </p>
            </div>

            <div className="p-2.5 rounded-[7px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed flex items-start gap-2">
              <Headphones className="w-3.5 h-3.5 text-[var(--accent-primary)] mt-0.5 shrink-0" />
              <span>
                <strong className="text-[var(--text-primary)]">Mục tiêu nghe:</strong> {media.listeningFocusVi}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
              <Sparkles className="w-3 h-3 text-[var(--accent-primary)]" />
              <span>Cụm từ đáng bắt tai trong video:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {media.keyExpressions.map((expr) => (
                <span
                  key={expr}
                  lang="en"
                  className="px-2 py-0.5 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[12px] font-medium text-[var(--text-primary)]"
                >
                  {expr}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
