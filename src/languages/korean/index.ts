import type { ILanguagePlugin } from '@core/plugin/contracts';

export const koreanPlugin: ILanguagePlugin = {
  meta: {
    code: 'ko',
    nameVi: 'Tiếng Hàn',
    nativeName: '한국어',
    sealGlyph: '한',
    watermarkGlyph: '한',
    accentLabel: 'Celadon Jade · Men Ngọc Thanh Từ',
    accentHexLight: '#2A6B62',
    scriptType: 'featural',
    proficiencyScale: 'TOPIK I–II',
    status: 'coming_soon',
    phaseTag: 'Giai đoạn 3 · Đang biên soạn học liệu',
    tagline: 'Giải mã logic hình học Hangul Jamo, quy tắc biến âm và cầu nối từ vựng Hán-Hàn.',
    capabilities: {
      hasPhoneticRuby: false,
      hasToneSystem: false,
      hasRadicalAnatomy: true,
      hasStrokePractice: true,
      speechLocale: 'ko-KR',
    },
    roadmapPillars: [
      {
        index: '01',
        title: 'Hệ thống Hangul & Biến âm',
        subtitle: 'Phụ âm theo vị trí cơ quan phát âm · Batchim',
        details: ['Giải thích cấu trúc khoa học ghép khối Jamo (C-V-C)', '7 quy tắc nối âm & đồng hóa phụ âm cốt lõi'],
      },
      {
        index: '02',
        title: 'Cầu nối Hán-Hàn & Kính ngữ',
        subtitle: 'Khai thác kho từ vựng gốc Hán đồng âm Việt',
        details: ['Đối chiếu trực tiếp âm Hán-Hàn ↔ Hán-Việt (학교 = Học hiệu)', 'Phân tầng đuôi câu lịch sự (해요체 / 합니다체)'],
      },
      {
        index: '03',
        title: 'Lộ trình TOPIK & Phòng Đọc',
        subtitle: 'Cấu trúc SOV & Tiểu từ định vị',
        details: ['Sơ đồ trực quan chuyển đổi trật tự SVO (Việt) → SOV (Hàn)', 'Đọc hội thoại đời sống kèm phân tách gốc động từ'],
      },
      {
        index: '04',
        title: 'Ôn tập SRS & Chia đuôi từ',
        subtitle: 'Luyện phản xạ chia bất quy tắc trên Core SM-2+',
        details: ['Lưu nhanh từ và đuôi ngữ pháp từ mọi bài đọc', 'Theo dõi độ phủ từ vựng TOPIK I–II'],
      },
    ],
  },
};
