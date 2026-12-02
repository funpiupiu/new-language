import type { ILanguagePlugin } from '@core/plugin/contracts';

export const englishPlugin: ILanguagePlugin = {
  meta: {
    code: 'en',
    nameVi: 'Tiếng Anh',
    nativeName: 'English',
    sealGlyph: 'En',
    watermarkGlyph: 'Aa',
    accentLabel: 'Oxford Slate · Lam Học Thuật',
    accentHexLight: '#264B6E',
    scriptType: 'alphabetic',
    proficiencyScale: 'CEFR A2–B2',
    status: 'active',
    phaseTag: 'Đang hoạt động · Giai đoạn 2',
    tagline: 'Làm chủ ngữ âm IPA, cụm từ tự nhiên (Collocations), gốc từ Latin–Hy Lạp và tư duy trục thời gian.',
    capabilities: {
      hasPhoneticRuby: true,
      hasToneSystem: false,
      hasRadicalAnatomy: true,
      hasStrokePractice: false,
      speechLocale: 'en-US',
    },
    roadmapPillars: [
      {
        index: '01',
        title: 'Ngữ âm IPA & Cặp âm Tối thiểu',
        subtitle: '6 cặp âm người Việt hay nhầm · Nhịp trọng âm',
        details: ['Phân biệt nguyên âm căng/lỏng (/ɪ/ vs /iː/) & phụ âm cuối', 'Nghe đối chiếu trực tiếp tốc độ 1.0x / 0.75x'],
      },
      {
        index: '02',
        title: 'Gốc từ Latin–Hy Lạp & Collocations',
        subtitle: 'Giải phẫu Hình vị (Prefix · Root · Suffix)',
        details: ['Mở khóa cả họ từ từ 8 gốc Latin tần suất cao', 'Học theo cụm cố định tự nhiên thay vì dịch từng từ rời'],
      },
      {
        index: '03',
        title: 'Trục thời gian Ngữ pháp & Editorial Reader',
        subtitle: 'Bài luận CEFR A2–B1+ · Tắt/mở IPA & Cụm từ',
        details: ['Sơ đồ SVG trục thời gian tách bạch Past vs Present Perfect', 'Chạm từ bất kỳ mở English Inspector mà không che mạch đọc'],
      },
      {
        index: '04',
        title: 'Ôn tập SRS Đa chiều',
        subtitle: 'Dùng chung Core Engine SM-2+ cô lập theo khóa en',
        details: ['Gợi nhớ chủ động từ vựng & collocations trong ngữ cảnh', 'Điều khiển hoàn toàn bằng bàn phím Space & 1–4'],
      },
    ],
  },
};
