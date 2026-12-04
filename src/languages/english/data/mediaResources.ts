import type { EnglishAccent } from '@core/domain/types';

export type MediaCategory = 'life' | 'science' | 'pronunciation' | 'thinking';

export interface CuratedMediaItem {
  id: string;
  unitId: string;
  readingIds?: string[];
  category: MediaCategory;
  levelCode: string;
  channel: string;
  durationLabel: string;
  accent: EnglishAccent;
  youtubeId: string;
  titleEn: string;
  titleVi: string;
  visualCaptionVi: string;
  listeningFocusVi: string;
  keyExpressions: string[];
  accentPalette: [string, string];
}

export interface ParsedPublicMedia {
  kind: 'youtube' | 'vimeo' | 'video';
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl?: string;
  videoId?: string;
}

export interface CustomSavedMedia {
  id: string;
  title: string;
  url: string;
  posterUrl?: string;
  notes?: string;
  addedAt: string;
}

/**
 * Strictly parses and validates public embeddable video URLs (YouTube, Vimeo, direct MP4/WebM).
 * Rejects javascript:, data:, or non-HTTP(S) protocols to prevent XSS.
 */
export function parsePublicMediaUrl(rawUrl: string): ParsedPublicMedia | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // 1. YouTube (watch?v=, youtu.be/, shorts/, embed/)
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (parsed.pathname.startsWith('/watch')) {
      videoId = parsed.searchParams.get('v') ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    }

    if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      return {
        kind: 'youtube',
        videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      };
    }
    return null;
  }

  // 2. Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = parsed.pathname.match(/\/(\d{6,12})/);
    if (match) {
      const id = match[1];
      return {
        kind: 'vimeo',
        videoId: id,
        embedUrl: `https://player.vimeo.com/video/${id}`,
        watchUrl: `https://vimeo.com/${id}`,
      };
    }
    return null;
  }

  // 3. Direct public HTML5 video file (.mp4, .webm, .ogg)
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)) {
    return {
      kind: 'video',
      embedUrl: parsed.toString(),
      watchUrl: parsed.toString(),
    };
  }

  return null;
}

export function isValidPublicImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getYoutubeThumbnail(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export function getYoutubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`;
}

export const ENGLISH_MEDIA_CATALOG: CuratedMediaItem[] = [
  {
    id: 'media-u1-routine',
    unitId: 'en-b1-u1',
    readingIds: ['en-r1-routine'],
    category: 'life',
    levelCode: 'A2–B1',
    channel: 'BBC Learning English',
    durationLabel: '5 phút',
    accent: 'en-GB',
    youtubeId: 'bq6GBbh3uhU',
    titleEn: 'How to Talk About Your Daily Routine',
    titleVi: 'Cách kể về thói quen hằng ngày tự nhiên như người bản xứ',
    visualCaptionVi: 'Hội thoại đời sống dùng Hiện tại Đơn và cụm từ sinh hoạt thực tế',
    listeningFocusVi: 'Nghe cách người nói dùng Hiện tại Đơn cho nhịp sinh hoạt hằng ngày và nhấn trọng âm ở các cụm động từ.',
    keyExpressions: ['daily routine', 'usually', 'make time for', 'wind down'],
    accentPalette: ['#1E3A5F', '#2E5B88'],
  },
  {
    id: 'media-u2-linking',
    unitId: 'en-b1-u2',
    category: 'pronunciation',
    levelCode: 'B1',
    channel: 'BBC Learning English',
    durationLabel: '4 phút',
    accent: 'en-GB',
    youtubeId: 'mV_CEIroJs8',
    titleEn: "Tim's Pronunciation Workshop: Consonant–Vowel Linking",
    titleVi: 'Bí quyết nối phụ âm sang nguyên âm khi nói tiếng Anh tốc độ tự nhiên',
    visualCaptionVi: 'Luyện tai nghe nối âm để bắt kịp câu nói nhanh không bị hụt từ',
    listeningFocusVi: 'Quan sát cách âm cuối phụ âm nối liền sang nguyên âm đầu từ kế tiếp ("hit_our", "launch_a").',
    keyExpressions: ['consonant-vowel linking', 'connected speech', 'natural rhythm'],
    accentPalette: ['#243B53', '#486581'],
  },
  {
    id: 'media-u3-wouldyou',
    unitId: 'en-b2-u3',
    category: 'pronunciation',
    levelCode: 'B1–B2',
    channel: 'BBC Learning English',
    durationLabel: '3 phút',
    accent: 'en-GB',
    youtubeId: '3rXlFsd-yUA',
    titleEn: "How to Pronounce 'Would You' in Real Conditionals",
    titleVi: 'Cách người bản xứ nối âm "Would you" trong câu điều kiện & đề nghị lịch sự',
    visualCaptionVi: 'Nghe thật cách "would you" biến thành /ˈwʊdʒu/ trong giao tiếp thực tế',
    listeningFocusVi: 'Lắng nghe âm /d/ + /j/ hòa thành /dʒ/ khi đặt câu hỏi điều kiện loại 2 ("What would you do?").',
    keyExpressions: ['would you', 'if you could', 'polite suggestion'],
    accentPalette: ['#1D3557', '#457B9D'],
  },
  {
    id: 'media-u4-critical',
    unitId: 'en-b2-u4',
    readingIds: ['en-r2-decisions', 'en-r3-feedback'],
    category: 'thinking',
    levelCode: 'B2',
    channel: 'TED-Ed',
    durationLabel: '4 phút',
    accent: 'en-US',
    youtubeId: 'dItUGF8GdTw',
    titleEn: '5 Tips to Improve Your Critical Thinking',
    titleVi: '5 nguyên tắc rèn tư duy phản biện và ra quyết định sáng suốt',
    visualCaptionVi: 'Nghe lập luận mạch lạc, phân tích giả định và cân nhắc nhiều góc nhìn',
    listeningFocusVi: 'Chú ý các cụm từ chuyển ý sắc bén khi đặt câu hỏi giả định và đánh giá bằng chứng.',
    keyExpressions: ['formulate your question', 'gather information', 'consider the implications', 'explore other points of view'],
    accentPalette: ['#2B2D42', '#4A4E69'],
  },
  {
    id: 'media-u5-sky',
    unitId: 'en-a2-u5',
    readingIds: ['en-sci-sky', 'en-sci-rainbow'],
    category: 'science',
    levelCode: 'A2+',
    channel: 'NASA Space Place',
    durationLabel: '2 phút',
    accent: 'en-US',
    youtubeId: 'o5qKCEy1gWc',
    titleEn: 'Why Is the Sky Blue?',
    titleVi: 'Vì sao bầu trời màu xanh — Giải thích trực quan từ NASA',
    visualCaptionVi: 'Minh họa trực quan tán xạ ánh sáng xanh & bước sóng trong khí quyển',
    listeningFocusVi: 'Nghe động từ Hiện tại Đơn số ít mô tả quy luật tự nhiên ("travels", "scatters", "reaches").',
    keyExpressions: ['short waves', 'atmosphere', 'scatters in all directions', 'reaches our eyes'],
    accentPalette: ['#0F4C81', '#2B7BBB'],
  },
  {
    id: 'media-u6-caffeine',
    unitId: 'en-b1-u6',
    readingIds: ['en-sci-caffeine-b2'],
    category: 'science',
    levelCode: 'B1',
    channel: 'TED-Ed',
    durationLabel: '5 phút',
    accent: 'en-US',
    youtubeId: 'VRtOBriWbGQ',
    titleEn: 'How Does Caffeine Keep Us Awake?',
    titleVi: 'Caffeine đánh thức não bộ và chặn thụ thể buồn ngủ như thế nào?',
    visualCaptionVi: 'Cơ chế phân tử adenosine & thụ thể giấc ngủ bằng hoạt họa sinh động',
    listeningFocusVi: 'Nghe chuỗi nhân–quả sinh học: adenosine tích tụ → caffeine chặn thụ thể → cơn mệt dồn lại.',
    keyExpressions: ['sleep receptors', 'blocks the signal', 'wears off', 'triggers a reaction'],
    accentPalette: ['#3E2723', '#6D4C41'],
  },
  {
    id: 'media-u7-thinking-tool',
    unitId: 'en-b1-u7',
    readingIds: ['en-sci-season', 'en-sci-sound'],
    category: 'thinking',
    levelCode: 'B1+',
    channel: 'TED-Ed',
    durationLabel: '5 phút',
    accent: 'en-US',
    youtubeId: 'VN_WnxnzZb8',
    titleEn: 'This Tool Will Help Improve Your Critical Thinking',
    titleVi: 'Công cụ đặt câu hỏi "Tại sao?" để bóc tách hiểu lầm phổ biến',
    visualCaptionVi: 'Rèn kỹ năng hỏi sâu và so sánh lập luận rõ ràng bằng tiếng Anh',
    listeningFocusVi: 'Lắng nghe cách người thuyết trình so sánh đối chiếu và đặt câu hỏi mở để kiểm chứng giả thuyết.',
    keyExpressions: ['contrary to', 'in contrast', 'question assumptions', 'much bigger role'],
    accentPalette: ['#1B4332', '#2D6A4F'],
  },
  {
    id: 'media-u8-ice',
    unitId: 'en-b1-u8',
    readingIds: ['en-sci-ice', 'en-sci-soap'],
    category: 'science',
    levelCode: 'B1',
    channel: 'TED-Ed',
    durationLabel: '4 phút',
    accent: 'en-US',
    youtubeId: 'UukRgqzk-KE',
    titleEn: 'Why Does Ice Float in Water?',
    titleVi: 'Vì sao nước đá nổi trên nước và bảo vệ sự sống dưới hồ đóng băng?',
    visualCaptionVi: 'Cấu trúc tinh thể mở của băng & bài tập luyện Khung Giải Thích 3 Câu',
    listeningFocusVi: 'Nghe cách diễn giả đối chiếu đa số vật chất với ngoại lệ kỳ diệu của nước đá.',
    keyExpressions: ['less dense', 'crystal structure', 'expands when it freezes', 'insulates life below'],
    accentPalette: ['#0B3954', '#087E8B'],
  },
  {
    id: 'media-u9-sleep',
    unitId: 'en-b2-u9',
    readingIds: ['en-sci-sleep', 'en-sci-circadian'],
    category: 'science',
    levelCode: 'B1+–B2',
    channel: 'TED-Ed',
    durationLabel: '5 phút',
    accent: 'en-US',
    youtubeId: 'gedoSfZvBgE',
    titleEn: "The Benefits of a Good Night's Sleep",
    titleVi: 'Điều kỳ diệu xảy ra với trí nhớ và não bộ khi bạn ngủ đủ giấc',
    visualCaptionVi: 'Nghe câu Bị động khoa học mô tả quá trình củng cố trí nhớ trong giấc ngủ sâu',
    listeningFocusVi: 'Bắt các cấu trúc bị động và từ vựng thần kinh học về giấc ngủ, melatonin và củng cố ký ức.',
    keyExpressions: ['memory consolidation', 'is disrupted', 'deep sleep', 'long-term retention'],
    accentPalette: ['#1A1B41', '#3B3F8C'],
  },
  {
    id: 'media-u10-blackhole',
    unitId: 'en-b2-u10',
    readingIds: ['en-sci-blackhole', 'en-sci-aurora'],
    category: 'science',
    levelCode: 'B2',
    channel: 'TED-Ed',
    durationLabel: '5 phút',
    accent: 'en-US',
    youtubeId: 'uPIlGvZnyng',
    titleEn: 'Could the Earth Be Swallowed by a Black Hole?',
    titleVi: 'Hố đen hoạt động thế nào và làm sao quan sát vật thể không phát sáng?',
    visualCaptionVi: 'Vũ trụ học trực quan giúp luyện Mệnh đề Quan hệ Rút gọn chuẩn B2',
    listeningFocusVi: 'Chú ý các cụm danh từ gọn sắc ("gas pulled toward", "stars orbiting") trong lời dẫn khoa học.',
    keyExpressions: ['event horizon', 'pulled toward', 'orbiting', 'glowing disk'],
    accentPalette: ['#111827', '#312E81'],
  },
  {
    id: 'media-u11-earthquake',
    unitId: 'en-b2-u11',
    readingIds: ['en-sci-earthquake', 'en-sci-biolum'],
    category: 'science',
    levelCode: 'B2',
    channel: 'TED-Ed',
    durationLabel: '5 phút',
    accent: 'en-US',
    youtubeId: 'jr0-KGrBvpo',
    titleEn: 'Why Are Earthquakes So Hard to Predict?',
    titleVi: 'Cơ chế đứt gãy địa chất, sóng P/S và giới hạn của cảnh báo sớm',
    visualCaptionVi: 'Luyện nghe bộ ba từ nối B2: whereas · consequently · nevertheless',
    listeningFocusVi: 'Nghe cách diễn giả phân biệt nguyên nhân, hệ quả và nhượng bộ trong giải thích hệ thống.',
    keyExpressions: ['tectonic plates', 'early-warning', 'whereas', 'consequently'],
    accentPalette: ['#4A2C2A', '#7F4F24'],
  },
  {
    id: 'media-u12-memory',
    unitId: 'en-b2-u12',
    readingIds: ['en-sci-memory', 'en-sci-memory-b2'],
    category: 'thinking',
    levelCode: 'B2+',
    channel: 'TED-Ed',
    durationLabel: '4 phút',
    accent: 'en-US',
    youtubeId: 'yOgAbgdriMc',
    titleEn: 'How Memories Form and How We Lose Them',
    titleVi: 'Ký ức hình thành thế nào và vì sao tự kiểm tra (Active Recall) giúp nhớ lâu?',
    visualCaptionVi: 'Tổng kết hành trình B2 bằng khoa học về chính bộ não đang học tiếng Anh của bạn',
    listeningFocusVi: 'Luyện tổng hợp 90 giây sau khi xem: nêu sự đánh đổi (trade-off), dẫn chứng và chốt kết luận.',
    keyExpressions: ['active retrieval', 'neural pathways', 'credible studies', 'long-term memory'],
    accentPalette: ['#1E3A5F', '#0F766E'],
  },
];

export function getMediaForUnit(unitId: string): CuratedMediaItem | null {
  return ENGLISH_MEDIA_CATALOG.find((m) => m.unitId === unitId) ?? null;
}

export function getMediaForReading(readingId: string): CuratedMediaItem | null {
  return ENGLISH_MEDIA_CATALOG.find((m) => m.readingIds?.includes(readingId)) ?? null;
}
