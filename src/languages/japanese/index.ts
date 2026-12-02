import type { ILanguagePlugin } from '@core/plugin/contracts';

export const japanesePlugin: ILanguagePlugin = {
  meta: {
    code: 'ja',
    nameVi: 'Tiếng Nhật',
    nativeName: '日本語',
    sealGlyph: '日',
    watermarkGlyph: 'あ',
    accentLabel: 'Aizome Indigo · Chàm Thủ Công',
    accentHexLight: '#3A467A',
    scriptType: 'mixed',
    proficiencyScale: 'JLPT N5–N1',
    status: 'coming_soon',
    phaseTag: 'Giai đoạn 4 · Đang biên soạn học liệu',
    tagline: 'Làm chủ Kana, giải phẫu Kanji qua cầu nối Hán-Việt và đọc hiểu tắt/mở Furigana.',
    capabilities: {
      hasPhoneticRuby: true,
      hasToneSystem: false,
      hasRadicalAnatomy: true,
      hasStrokePractice: true,
      speechLocale: 'ja-JP',
    },
    roadmapPillars: [
      {
        index: '01',
        title: 'Hiragana, Katakana & Pitch Accent',
        subtitle: 'Bảng 46 âm cơ bản · Biểu đồ cao độ giọng Tokyo',
        details: ['Luyện nhận diện cặp chữ dễ nhầm bằng nguồn gốc thảo thư', 'Trực quan hóa đường Pitch Accent (Heiban / Atamadaka)'],
      },
      {
        index: '02',
        title: 'Kanji Anatomy & Âm Hán-Việt',
        subtitle: 'Bộ thủ · Phân tách On-yomi & Kun-yomi',
        details: ['Tận dụng triệt để âm Hán-Việt để nhớ nghĩa Kanji siêu tốc', 'Mô phỏng thứ tự nét chuẩn trên khung ô vuông'],
      },
      {
        index: '03',
        title: 'JLPT & Phòng Đọc Furigana',
        subtitle: 'Bật/tắt Furigana 1 chạm như cai Pinyin',
        details: ['Ngữ pháp công thức theo trợ từ (は, が, を, に, で)', 'Văn bản đọc hiểu phân tầng N5 → N3 kèm Inspector'],
      },
      {
        index: '04',
        title: 'Ôn tập SRS Đa chiều',
        subtitle: 'Nhận mặt Kanji · Nghe đọc · Chia thể động từ',
        details: ['Tái sử dụng trọn vẹn Core SRS Engine SM-2+', 'Đồng bộ lộ trình liên thông giữa Hán tự Trung – Nhật'],
      },
    ],
  },
};
