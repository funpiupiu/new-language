import { ArrowLeft, Bell, BellRing, Check } from 'lucide-react';
import type { LanguageTrackMeta } from '@core/domain/types';
import { useAppStore } from '@core/stores/useAppStore';
import { Badge } from '@ds/primitives/Badge';
import { Button } from '@ds/primitives/Button';

interface ComingSoonPreviewProps {
  meta: LanguageTrackMeta;
}

export function ComingSoonPreview({ meta }: ComingSoonPreviewProps) {
  const setActiveLang = useAppStore((s) => s.setActiveLang);
  const interestedTracks = useAppStore((s) => s.data.interestedTracks);
  const toggleInterestedTrack = useAppStore((s) => s.toggleInterestedTrack);
  const isInterested = interestedTracks.includes(meta.code);

  return (
    <div className="relative mx-auto max-w-[880px] px-6 py-10 md:px-10 md:py-14 overflow-hidden">
      {/* Subtle Heritage Watermark Glyph */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 right-4 md:right-8 text-[180px] md:text-[240px] leading-none font-editorial opacity-[0.045] text-[var(--accent-primary)]"
      >
        {meta.watermarkGlyph}
      </div>

      {/* Editorial Header */}
      <header className="relative z-10 max-w-[640px]">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge tone="accent">{meta.phaseTag}</Badge>
          <Badge tone="outline">{meta.proficiencyScale}</Badge>
          <span className="text-[11px] text-[var(--text-tertiary)]">· {meta.accentLabel}</span>
        </div>

        <h1 className="font-editorial text-[34px] md:text-[40px] font-medium leading-[1.18] text-[var(--text-primary)]">
          {meta.nameVi}{' '}
          <span className="text-[var(--text-tertiary)] font-normal">({meta.nativeName})</span>
        </h1>

        <p className="mt-3.5 text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
          {meta.tagline}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setActiveLang('zh')}>
            <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
            <span>Quay lại Bàn học Tiếng Trung</span>
          </Button>
          <Button variant="secondary" onClick={() => toggleInterestedTrack(meta.code)}>
            {isInterested ? (
              <>
                <BellRing className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
                <span>Đã đánh dấu quan tâm</span>
              </>
            ) : (
              <>
                <Bell className="w-4 h-4" strokeWidth={1.6} />
                <span>Đánh dấu quan tâm lộ trình này</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Architectural 4-Pillar Curriculum Blueprint */}
      <section className="relative z-10 mt-12 pt-8 border-t border-[var(--border-subtle)]">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <div>
            <h2 className="font-editorial text-[22px] font-medium text-[var(--text-primary)]">
              Kiến trúc Học thuật 4 Trụ cột (Sẵn sàng tích hợp)
            </h2>
            <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
              Lộ trình {meta.nameVi} kết nối trực tiếp vào cùng nền tảng Core SRS, Phòng Đọc và Inspector đã dựng sẵn.
            </p>
          </div>
          <span className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
            Plugin: languages/{meta.code}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meta.roadmapPillars.map((pillar) => (
            <article
              key={pillar.index}
              className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono-meta text-[11px] font-semibold tracking-[0.08em] text-[var(--accent-primary)]">
                    TRỤ {pillar.index}
                  </span>
                  <span className="text-[11px] text-[var(--text-tertiary)]">{meta.proficiencyScale}</span>
                </div>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)] leading-snug">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">{pillar.subtitle}</p>

                <ul className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] space-y-2">
                  {pillar.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      <Check className="w-3.5 h-3.5 mt-1 text-[var(--accent-primary)] shrink-0" strokeWidth={2} />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
