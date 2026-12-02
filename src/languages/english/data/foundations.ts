import type { MinimalPairEntry, RootFamilyEntry } from '@core/domain/types';
import {
  ENGLISH_CONNECTED_SPEECH,
  ENGLISH_MINIMAL_PAIRS_EXTRA,
  ENGLISH_ROOT_FAMILIES_EXTRA,
  type ConnectedSpeechRule,
} from './foundationsExpanded';

export { ENGLISH_CONNECTED_SPEECH, type ConnectedSpeechRule };

const ENGLISH_MINIMAL_PAIRS_CORE: MinimalPairEntry[] = [
  {
    id: 'mp_i_long_short',
    contrastLabel: '/ɪ/ vs /iː/',
    category: 'Nguyên âm căng / lỏng',
    left: { word: 'ship', ipa: '/ʃɪp/', meaningVi: 'con tàu' },
    right: { word: 'sheep', ipa: '/ʃiːp/', meaningVi: 'con cừu' },
    articulationTipVi:
      '/ɪ/ thả lỏng cơ môi và phát gọn ngắn (gần giữa i và ê); /iː/ căng nhẹ khóe miệng sang hai bên và kéo dài hơn.',
    vietnameseTrapVi:
      'Người Việt hay đọc cả hai giống chữ "i" ngắn tiếng Việt khiến "live /lɪv/" và "leave /liːv/" nghe giống hệt nhau.',
  },
  {
    id: 'mp_th_s',
    contrastLabel: '/θ/ vs /s/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'think', ipa: '/θɪŋk/', meaningVi: 'suy nghĩ' },
    right: { word: 'sink', ipa: '/sɪŋk/', meaningVi: 'chìm / bồn rửa' },
    articulationTipVi:
      'Với /θ/, đặt nhẹ đầu lưỡi chạm mép răng cửa trên rồi thổi luồng hơi êm ra (không rung cổ họng).',
    vietnameseTrapVi:
      'Tránh thay /θ/ bằng âm "th" tiếng Việt (đẩy hơi sau răng) hoặc âm "s", khiến "think" bị nghe thành "sink" hoặc "tink".',
  },
  {
    id: 'mp_s_sh',
    contrastLabel: '/s/ vs /ʃ/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'see', ipa: '/siː/', meaningVi: 'nhìn thấy' },
    right: { word: 'she', ipa: '/ʃiː/', meaningVi: 'cô ấy' },
    articulationTipVi:
      '/s/ giữ môi dẹt tự nhiên; /ʃ/ chu tròn nhẹ môi ra phía trước và nâng mặt lưỡi tạo luồng gió dày như tiếng suỵt.',
    vietnameseTrapVi:
      'Quên tròn môi khi đọc /ʃ/ làm người nghe không phân biệt được "see" và "she", hay "seat" và "sheet".',
  },
  {
    id: 'mp_ae_e',
    contrastLabel: '/æ/ vs /e/',
    category: 'Nguyên âm căng / lỏng',
    left: { word: 'bad', ipa: '/bæd/', meaningVi: 'tệ, xấu' },
    right: { word: 'bed', ipa: '/bed/', meaningVi: 'chiếc giường' },
    articulationTipVi:
      '/æ/ hạ hàm dưới rộng hơn hẳn chữ "e" tiếng Việt (mở miệng đọc "a" nhưng kéo mặt lưỡi hướng về "e").',
    vietnameseTrapVi:
      'Đọc hẹp hàm làm "man /mæn/" trùng với "men /men/" và "bad" trùng với "bed".',
  },
  {
    id: 'mp_ch_sh',
    contrastLabel: '/tʃ/ vs /ʃ/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'cheap', ipa: '/tʃiːp/', meaningVi: 'rẻ' },
    right: { word: 'sheep', ipa: '/ʃiːp/', meaningVi: 'con cừu' },
    articulationTipVi:
      '/tʃ/ là âm tắc-xát: chặn hơi bằng đầu lưỡi chạm lợi rồi bật mạnh dứt khoát; /ʃ/ là luồng hơi xát trôi liên tục.',
    vietnameseTrapVi:
      'Thiếu lực bật /t/ ở đầu âm khiến "check" hay "chair" nghe mềm yếu như "sheck / share".',
  },
  {
    id: 'mp_final_stops',
    contrastLabel: '/-t/ vs /-k/',
    category: 'Âm cuối (Final Sounds)',
    left: { word: 'light', ipa: '/laɪt/', meaningVi: 'ánh sáng / nhẹ' },
    right: { word: 'like', ipa: '/laɪk/', meaningVi: 'thích / giống' },
    articulationTipVi:
      'Giữ điểm chạm cuối rõ ràng: /t/ chạm đầu lưỡi lên lợi trên; /k/ nâng cuống lưỡi chạm vòm mềm trước khi ngắt âm.',
    vietnameseTrapVi:
      'Nuốt phụ âm cuối khiến cả "light", "like", "line" và "lie" đều rơi về một âm duy nhất là "lai".',
  },
];

export const ENGLISH_MINIMAL_PAIRS: MinimalPairEntry[] = [
  ...ENGLISH_MINIMAL_PAIRS_CORE,
  ...ENGLISH_MINIMAL_PAIRS_EXTRA,
];

const ENGLISH_ROOT_FAMILIES_CORE: RootFamilyEntry[] = [
  {
    id: 'root_spect',
    root: 'spect / spic',
    origin: 'Latin',
    coreMeaningVi: 'Nhìn, quan sát, xem xét',
    visualLogicVi:
      'Bắt nguồn từ động từ Latin "specere" (nhìn). Chỉ cần thay tiền tố hướng nhìn là mở khóa cả chục từ học thuật.',
    derivedWords: [
      { vocabId: 'en_perspective', word: 'perspective', breakdown: 'per (xuyên suốt) + spect', meaningVi: 'góc nhìn, quan điểm' },
      { word: 'inspect', breakdown: 'in (vào trong) + spect', meaningVi: 'kiểm tra, thanh tra' },
      { word: 'respect', breakdown: 're (ngoái nhìn lại) + spect', meaningVi: 'tôn trọng' },
      { word: 'prospect', breakdown: 'pro (phía trước) + spect', meaningVi: 'triển vọng' },
    ],
  },
  {
    id: 'root_struct',
    root: 'struct',
    origin: 'Latin',
    coreMeaningVi: 'Xây dựng, sắp đặt kết cấu',
    visualLogicVi:
      'Từ "struere" (xếp lớp, kiến tạo). Dùng cho cả kiến trúc vật lý lẫn cấu trúc tư duy, bài viết và tổ chức.',
    derivedWords: [
      { vocabId: 'en_structure', word: 'structure', breakdown: 'struct + ure', meaningVi: 'cấu trúc, kết cấu' },
      { word: 'construct', breakdown: 'con (cùng nhau) + struct', meaningVi: 'xây dựng' },
      { word: 'instruct', breakdown: 'in (vào trong) + struct', meaningVi: 'hướng dẫn, chỉ dạy' },
      { word: 'infrastructure', breakdown: 'infra (bên dưới) + struct', meaningVi: 'cơ sở hạ tầng' },
    ],
  },
  {
    id: 'root_cred',
    root: 'cred',
    origin: 'Latin',
    coreMeaningVi: 'Tin tưởng, tín nhiệm',
    visualLogicVi:
      'Gốc Latin "credere" (tin). Xuất hiện dày đặc trong tài chính, báo chí và lập luận học thuật.',
    derivedWords: [
      { vocabId: 'en_credible', word: 'credible', breakdown: 'cred + ible (có thể)', meaningVi: 'đáng tin cậy' },
      { word: 'incredible', breakdown: 'in (không) + cred + ible', meaningVi: 'phi thường, khó tin' },
      { word: 'credibility', breakdown: 'cred + ibility', meaningVi: 'uy tín, độ tin cậy' },
      { word: 'credit', breakdown: 'cred + it', meaningVi: 'tín dụng, công lao' },
    ],
  },
  {
    id: 'root_dict',
    root: 'dict',
    origin: 'Latin',
    coreMeaningVi: 'Nói, tuyên bố, phán quyết',
    visualLogicVi:
      'Từ "dicere" (nói ra). Ghép với tiền tố thời gian hoặc chiều hướng sẽ đoán được ngay nghĩa gốc.',
    derivedWords: [
      { vocabId: 'en_predict', word: 'predict', breakdown: 'pre (trước) + dict', meaningVi: 'dự đoán' },
      { word: 'contradict', breakdown: 'contra (ngược lại) + dict', meaningVi: 'mâu thuẫn, phản bác' },
      { word: 'verdict', breakdown: 'ver (sự thật) + dict', meaningVi: 'phán quyết' },
      { word: 'dictionary', breakdown: 'dict + ionary', meaningVi: 'từ điển' },
    ],
  },
  {
    id: 'root_luc',
    root: 'luc / lum / clar',
    origin: 'Latin',
    coreMeaningVi: 'Ánh sáng, sự sáng tỏ',
    visualLogicVi:
      'Hệ gốc từ biểu thị ánh sáng và độ trong suốt — được tiếng Anh học thuật mượn để chỉ sự rõ ràng trong tư duy.',
    derivedWords: [
      { vocabId: 'en_lucid', word: 'lucid', breakdown: 'luc (sáng) + id', meaningVi: 'mạch lạc, sáng suốt' },
      { vocabId: 'en_clarify', word: 'clarify', breakdown: 'clar (trong) + ify', meaningVi: 'làm rõ' },
      { word: 'illuminate', breakdown: 'il + lumin (sáng) + ate', meaningVi: 'soi sáng, làm sáng tỏ' },
    ],
  },
  {
    id: 'root_tract',
    root: 'tract',
    origin: 'Latin',
    coreMeaningVi: 'Kéo, rút, lôi cuốn',
    visualLogicVi:
      'Từ "trahere" (kéo đi). Tiền tố đi trước cho biết hướng kéo: lại gần (at-), tách lệch (dis-), hay rút ra (ex-).',
    derivedWords: [
      { vocabId: 'en_distraction', word: 'distraction', breakdown: 'dis (lệch) + tract + ion', meaningVi: 'sự xao nhãng' },
      { word: 'attract', breakdown: 'at (lại gần) + tract', meaningVi: 'thu hút' },
      { word: 'extract', breakdown: 'ex (ra ngoài) + tract', meaningVi: 'trích xuất' },
      { word: 'contract', breakdown: 'con (kéo lại cùng) + tract', meaningVi: 'hợp đồng / co lại' },
    ],
  },
  {
    id: 'root_vers',
    root: 'vers / vert',
    origin: 'Latin',
    coreMeaningVi: 'Xoay, chuyển hướng, đảo ngược',
    visualLogicVi:
      'Gốc "vertere" (quay đầu). Tạo ra hàng loạt từ mô tả sự thay đổi, đa dạng và trao đổi hội thoại.',
    derivedWords: [
      { vocabId: 'en_reversible', word: 'reversible', breakdown: 're (lại) + vers + ible', meaningVi: 'có thể đảo ngược' },
      { word: 'convert', breakdown: 'con + vert', meaningVi: 'chuyển đổi' },
      { word: 'diverse', breakdown: 'di (nhiều hướng) + vers', meaningVi: 'đa dạng' },
      { word: 'conversation', breakdown: 'con (qua lại) + vers', meaningVi: 'cuộc trò chuyện' },
    ],
  },
  {
    id: 'root_cis',
    root: 'cis / cid',
    origin: 'Latin',
    coreMeaningVi: 'Cắt đứt, chốt dứt khoát',
    visualLogicVi:
      'Từ "caedere" (cắt). Ra quyết định (de-cide) theo nghĩa gốc là "cắt bỏ các lựa chọn còn lại" để chọn một đường duy nhất.',
    derivedWords: [
      { vocabId: 'en_make_decision', word: 'decision', breakdown: 'de (dứt) + cis + ion', meaningVi: 'quyết định' },
      { word: 'concise', breakdown: 'con (gọn) + cise', meaningVi: 'súc tích, cô đọng' },
      { word: 'precise', breakdown: 'pre (cắt chuẩn) + cise', meaningVi: 'chính xác tuyệt đối' },
    ],
  },
  {
    id: 'root_cap',
    root: 'cap / cept / ceive',
    origin: 'Latin',
    coreMeaningVi: 'Nắm bắt, tiếp nhận (tín hiệu / ý niệm)',
    visualLogicVi:
      'Gốc "capere" (nắm lấy). Xuất hiện dày đặc trong khoa học thần kinh và tư duy: receptor (thụ thể), perceive (tri giác), concept (khái niệm).',
    derivedWords: [
      { vocabId: 'en_receptor', word: 'receptor', breakdown: 're (lại) + cept + or', meaningVi: 'thụ thể tiếp nhận' },
      { vocabId: 'en_perceive', word: 'perceive', breakdown: 'per (xuyên suốt) + ceive', meaningVi: 'cảm nhận, tri giác' },
      { word: 'concept', breakdown: 'con (cùng) + cept', meaningVi: 'khái niệm' },
    ],
  },
  {
    id: 'root_atmos',
    root: 'atmos / chron / nov',
    origin: 'Greek',
    coreMeaningVi: 'Khí quyển · Thời gian · Sự mới mẻ (Khoa học Đời sống)',
    visualLogicVi:
      'Cụm gốc Hy Lạp–Latin phổ biến nhất trong các bài giải thích hiện tượng tự nhiên và khoa học nhận thức.',
    derivedWords: [
      { vocabId: 'en_atmosphere', word: 'atmosphere', breakdown: 'atmos (khí) + sphaira (cầu)', meaningVi: 'khí quyển / bầu không khí' },
      { vocabId: 'en_novelty', word: 'novelty', breakdown: 'nov (mới) + elty', meaningVi: 'sự mới mẻ' },
      { vocabId: 'en_evaporate', word: 'evaporate', breakdown: 'e (ra) + vapor (hơi) + ate', meaningVi: 'bay hơi' },
    ],
  },
];

export const ENGLISH_ROOT_FAMILIES: RootFamilyEntry[] = [
  ...ENGLISH_ROOT_FAMILIES_CORE,
  ...ENGLISH_ROOT_FAMILIES_EXTRA,
];
