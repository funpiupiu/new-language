import type { ILanguagePlugin } from '@core/plugin/contracts';
import { CHINESE_VOCAB_MAP } from './data/vocab';
import { CHINESE_RADICALS_PREVIEW } from './data/radicals';
import { CHINESE_LESSONS } from './data/lessons';
import { CHINESE_GRADED_TEXTS } from './data/readings';

export const chinesePlugin: ILanguagePlugin = {
  meta: {
    code: 'zh',
    nameVi: 'Tiếng Trung',
    nativeName: '中文',
    sealGlyph: '中',
    watermarkGlyph: '文',
    accentLabel: 'Cinnabar Seal · Đỏ Chu Sa',
    accentHexLight: '#B23A2E',
    scriptType: 'logographic',
    proficiencyScale: 'HSK 1–6',
    status: 'active',
    phaseTag: 'Đang hoạt động · Giai đoạn 1',
    tagline: 'Tư duy hệ thống theo Bộ thủ, Thanh điệu trực quan và Cầu nối Hán-Việt.',
    capabilities: {
      hasPhoneticRuby: true,
      hasToneSystem: true,
      hasRadicalAnatomy: true,
      hasStrokePractice: true,
      speechLocale: 'zh-CN',
    },
    roadmapPillars: [
      {
        index: '01',
        title: 'Ngữ âm & 4 Thanh điệu',
        subtitle: 'Pinyin 21×36 · Biểu đồ cao độ 5 bậc Chao',
        details: ['Nhóm âm bật hơi / uốn lưỡi đối chiếu tiếng Việt', '3 quy tắc biến điệu cốt lõi (你好, 不, 一)'],
      },
      {
        index: '02',
        title: 'Giải phẫu Bộ thủ & Hán-Việt',
        subtitle: 'Chiết tự Hình–Thanh–Nghĩa · Ô Mễ tự cách',
        details: ['Biến chữ Hán thành hệ khối lắp ghép có quy luật', 'Kích hoạt 60% lợi thế vốn từ Hán-Việt sẵn có'],
      },
      {
        index: '03',
        title: 'Lộ trình HSK & Phòng Đọc i+1',
        subtitle: 'Ngữ pháp công thức khối · Cai Pinyin độc lập',
        details: ['Hội thoại kịch bản in ấn & đối chiếu trật tự Việt–Trung', 'Chạm từ bất kỳ mở Linguistic Inspector không che dòng đọc'],
      },
      {
        index: '04',
        title: 'Ôn tập Chủ động SRS',
        subtitle: 'Thuật toán SM-2+ · Lưu thẻ 1 chạm',
        details: ['Tối ưu trí nhớ dài hạn theo đường cong lãng quên', 'Điều khiển hoàn toàn bằng bàn phím Space & 1–4'],
      },
    ],
  },
  getVocabMap: () => CHINESE_VOCAB_MAP,
  getRadicals: () => CHINESE_RADICALS_PREVIEW,
  getLessons: () => CHINESE_LESSONS,
  getGradedTexts: () => CHINESE_GRADED_TEXTS,
};
