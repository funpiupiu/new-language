import { useState } from 'react';
import { AppShell } from '@app/shell/AppShell';
import { ToneContourSvg } from '@langs/chinese/components/ToneContourSvg';
import { MizigeBox } from '@langs/chinese/components/MizigeBox';
import { CHINESE_RADICALS_PREVIEW } from '@langs/chinese/data/radicals';
import { AudioTrigger } from '@ds/patterns/AudioTrigger';
import { Badge } from '@ds/primitives/Badge';
import { useAppStore } from '@core/stores/useAppStore';
import type { ToneNumber } from '@core/domain/types';
import { EnglishFoundationsView } from '@langs/english/views/EnglishFoundationsView';
import { cn } from '@shared/cn';

const TONE_CARDS: Array<{
  tone: ToneNumber;
  name: string;
  chao: string;
  sampleHanzi: string;
  samplePinyin: string;
  sampleVi: string;
  guideVi: string;
}> = [
  {
    tone: 1,
    name: 'Thanh 1 · Âm bình',
    chao: '55',
    sampleHanzi: '妈',
    samplePinyin: 'mā',
    sampleVi: 'Mẹ',
    guideVi: 'Giữ cao độ ngang, phẳng và ngân nhẹ ở tầng cao nhất — cao hơn thanh ngang tiếng Việt một chút.',
  },
  {
    tone: 2,
    name: 'Thanh 2 · Dương bình',
    chao: '35',
    sampleHanzi: '麻',
    samplePinyin: 'má',
    sampleVi: 'Cây gai / Tê',
    guideVi: 'Đi lên gọn và dứt khoát từ tầng giữa lên đỉnh, gần giống giọng hỏi ngạc nhiên "hả?" trong tiếng Việt.',
  },
  {
    tone: 3,
    name: 'Thanh 3 · Thượng thanh',
    chao: '214',
    sampleHanzi: '马',
    samplePinyin: 'mǎ',
    sampleVi: 'Con ngựa',
    guideVi: 'Hạ giọng sâu xuống đáy trầm nhất rồi nhích nhẹ lên — chú ý phần trầm sâu quan trọng hơn phần hất lên.',
  },
  {
    tone: 4,
    name: 'Thanh 4 · Khứ thanh',
    chao: '51',
    sampleHanzi: '骂',
    samplePinyin: 'mà',
    sampleVi: 'Mắng',
    guideVi: 'Rơi nhanh, mạnh và dứt khoát từ đỉnh 5 xuống đáy 1 — mạnh và gọn hơn dấu huyền tiếng Việt.',
  },
];

export function FoundationsPreviewPage() {
  const activeLang = useAppStore((s) => s.data.activeLang);
  if (activeLang === 'en') {
    return <EnglishFoundationsView />;
  }
  return <ChineseFoundationsPreview />;
}

function ChineseFoundationsPreview() {
  const [tab, setTab] = useState<'tones' | 'radicals'>('tones');
  const [activeTone, setActiveTone] = useState<ToneNumber>(1);
  const inspectVocab = useAppStore((s) => s.inspectVocab);

  return (
    <AppShell breadcrumb="Nền tảng Âm & Chữ">
      <div className="mx-auto max-w-[900px] px-5 py-8 md:px-10 md:py-10 space-y-8">
        <header className="pb-6 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge tone="accent">Trụ 01 & 02 · Nền tảng</Badge>
              <Badge tone="outline">Bản xem trước Phase 1A</Badge>
            </div>
            <h1 className="font-editorial text-[30px] font-medium text-[var(--text-primary)] leading-tight">
              Hệ thống Thanh điệu & Giải phẫu Bộ thủ
            </h1>
            <p className="mt-2 text-[14px] text-[var(--text-secondary)] max-w-[580px] leading-relaxed">
              Thay vì học vẹt từng mặt chữ, người học nắm quy luật cao độ 5 bậc Chao và bộ khung Bộ thủ cốt lõi làm gốc tư duy.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] shrink-0">
            <button
              type="button"
              onClick={() => setTab('tones')}
              className={cn(
                'px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer',
                tab === 'tones'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              4 Thanh điệu (5 bậc)
            </button>
            <button
              type="button"
              onClick={() => setTab('radicals')}
              className={cn(
                'px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer',
                tab === 'radicals'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              8 Bộ thủ cốt lõi
            </button>
          </div>
        </header>

        {tab === 'tones' && (
          <div className="editorial-card-fade space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {TONE_CARDS.map((card) => {
                const isSelected = activeTone === card.tone;
                return (
                  <article
                    key={card.tone}
                    onClick={() => setActiveTone(card.tone)}
                    className={cn(
                      'p-4 rounded-[10px] border bg-[var(--bg-surface)] flex flex-col justify-between transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={cn('text-[12px] font-semibold', `tone-${card.tone}`)}>
                          {card.name}
                        </span>
                        <span className="font-mono-meta text-[11px] text-[var(--text-tertiary)]">
                          {card.chao}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                        <ToneContourSvg tone={card.tone} active={isSelected} />
                      </div>

                      <div className="mt-3.5 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span lang="zh-Hans" className={cn('font-hanzi text-[26px]', `tone-${card.tone}`)}>
                            {card.sampleHanzi}
                          </span>
                          <span className="font-pinyin text-[14px] font-medium text-[var(--text-primary)]">
                            {card.samplePinyin}
                          </span>
                          <span className="text-[12px] text-[var(--text-tertiary)]">({card.sampleVi})</span>
                        </div>
                        <AudioTrigger text={card.sampleHanzi} compact />
                      </div>
                    </div>

                    <p className="mt-3 pt-3 border-t border-[var(--border-subtle)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                      {card.guideVi}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* 3 Essential Tone Sandhi Rules */}
            <section className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-[var(--text-tertiary)] mb-3.5">
                3 Quy tắc Biến điệu Cốt lõi (HSK 1)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {[
                  {
                    rule: 'Thanh 3 + Thanh 3 → 2 + 3',
                    example: '你好',
                    detail: 'nǐ hǎo → đọc tự nhiên thành ní hǎo',
                  },
                  {
                    rule: 'Biến điệu chữ 不 (bù)',
                    example: '不是',
                    detail: 'Trước Thanh 4 đổi lên Thanh 2: bú shì',
                  },
                  {
                    rule: 'Biến điệu chữ 一 (yī)',
                    example: '一起 / 一个',
                    detail: 'Trước T1–T3 đọc yì (yìqǐ); trước T4 đọc yí (yí gè)',
                  },
                ].map((item) => (
                  <div
                    key={item.rule}
                    className="p-3.5 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                  >
                    <div className="text-[12.5px] font-semibold text-[var(--accent-primary)]">{item.rule}</div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span lang="zh-Hans" className="font-hanzi text-[20px] text-[var(--text-primary)]">
                        {item.example}
                      </span>
                      <AudioTrigger text={item.example.split(' ')[0]} compact />
                    </div>
                    <p className="mt-1 text-[12px] text-[var(--text-secondary)]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'radicals' && (
          <div className="editorial-card-fade space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHINESE_RADICALS_PREVIEW.map((rad) => (
                <article
                  key={rad.id}
                  className="p-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-start gap-4"
                >
                  <MizigeBox glyph={rad.symbol} size="md" strokeCount={rad.strokeCount} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                          Bộ {rad.nameVi}
                        </span>
                        {rad.variant && (
                          <span lang="zh-Hans" className="font-hanzi ml-1.5 text-[14px] text-[var(--text-tertiary)]">
                            ({rad.variant})
                          </span>
                        )}
                      </div>
                      <Badge tone="outline">{rad.category}</Badge>
                    </div>
                    <p className="text-[12.5px] font-medium text-[var(--accent-primary)] mt-0.5">
                      {rad.sinoVietnamese} · {rad.meaningVi}
                    </p>
                    <p className="text-[12.5px] text-[var(--text-secondary)] mt-2 leading-relaxed">
                      {rad.visualLogicVi}
                    </p>

                    <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-1.5">
                      {rad.exampleWords.map((ex) => (
                        <button
                          key={`${rad.id}-${ex.hanzi}`}
                          type="button"
                          onClick={() => inspectVocab(ex.vocabId)}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-tint)] transition-colors cursor-pointer"
                        >
                          <span lang="zh-Hans" className="font-hanzi text-[15px] text-[var(--text-primary)]">
                            {ex.hanzi}
                          </span>
                          <span className="font-pinyin text-[11px] text-[var(--text-tertiary)]">
                            {ex.pinyin}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-[12.5px] text-[var(--text-tertiary)] text-center pt-2">
              Giai đoạn 1B sẽ mở rộng đầy đủ Ma trận Pinyin 21×36 tương tác, 16+ bộ thủ và mô phỏng thứ tự nét trực tiếp.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
