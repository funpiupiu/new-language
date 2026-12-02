import type { MinimalPairEntry, RootFamilyEntry } from '@core/domain/types';

export interface ConnectedSpeechRule {
  id: string;
  code: string;
  titleVi: string;
  titleEn: string;
  ipaTag: string;
  summaryVi: string;
  vietnameseTipVi: string;
  examples: Array<{
    writtenEn: string;
    spokenCue: string;
    meaningVi: string;
  }>;
}

export const ENGLISH_MINIMAL_PAIRS_EXTRA: MinimalPairEntry[] = [
  {
    id: 'mp_u_long_short',
    contrastLabel: '/ʊ/ vs /uː/',
    category: 'Nguyên âm căng / lỏng',
    left: { word: 'full', ipa: '/fʊl/', meaningVi: 'đầy' },
    right: { word: 'fool', ipa: '/fuːl/', meaningVi: 'kẻ ngốc' },
    articulationTipVi:
      '/ʊ/ thả lỏng môi, âm rất ngắn gần giữa "u" và "ư"; /uː/ chu tròn môi căng về phía trước và kéo dài.',
    vietnameseTrapVi:
      'Đọc đều giống chữ "u" tiếng Việt làm "pull /pʊl/" và "pool /puːl/" nghe giống hệt nhau.',
  },
  {
    id: 'mp_uh_ah',
    contrastLabel: '/ʌ/ vs /ɑː/',
    category: 'Nguyên âm căng / lỏng',
    left: { word: 'cut', ipa: '/kʌt/', meaningVi: 'cắt' },
    right: { word: 'cart', ipa: '/kɑːrt/', meaningVi: 'xe đẩy' },
    articulationTipVi:
      '/ʌ/ thả lỏng hoàn toàn khoang miệng, bật ngắn gọn như "â" nhẹ; /ɑː/ mở rộng hàm dưới, kéo dài và trầm hơn.',
    vietnameseTrapVi:
      'Dễ nhầm "luck /lʌk/" với "lock /lɑːk/" hoặc "hut" với "heart" khi nói nhanh.',
  },
  {
    id: 'mp_p_b',
    contrastLabel: '/p/ vs /b/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'pat', ipa: '/pæt/', meaningVi: 'vỗ nhẹ' },
    right: { word: 'bat', ipa: '/bæt/', meaningVi: 'con dơi / gậy' },
    articulationTipVi:
      '/p/ ở đầu từ PHẢI bật luồng gió mạnh (đặt tờ giấy trước miệng sẽ rung); /b/ rung dây thanh và không bật gió.',
    vietnameseTrapVi:
      'Người Việt hay đọc /p/ quá nhẹ giống /b/, khiến "pack" nghe giống "back" và "pay" nghe giống "bay".',
  },
  {
    id: 'mp_dh_d',
    contrastLabel: '/ð/ vs /d/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'they', ipa: '/ðeɪ/', meaningVi: 'họ' },
    right: { word: 'day', ipa: '/deɪ/', meaningVi: 'ngày' },
    articulationTipVi:
      '/ð/ đặt nhẹ đầu lưỡi chạm mép răng cửa trên rồi rung cổ họng (như /θ/ nhưng có tiếng); /d/ đập lưỡi vào lợi trên.',
    vietnameseTrapVi:
      'Đọc "they, this, that" bằng âm "d/đ" tiếng Việt làm mất độ mượt khi nối âm trong câu giao tiếp.',
  },
  {
    id: 'mp_l_n',
    contrastLabel: '/l/ vs /n/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'light', ipa: '/laɪt/', meaningVi: 'ánh sáng' },
    right: { word: 'night', ipa: '/naɪt/', meaningVi: 'ban đêm' },
    articulationTipVi:
      '/l/ để luồng hơi thoát qua hai bên lưỡi (không ra mũi); /n/ chặn hoàn toàn miệng để âm vang qua khoang mũi.',
    vietnameseTrapVi:
      'Đặc biệt quan trọng ở cuối từ ("feel" vs "fine", "tall" vs "tone") — giữ đầu lưỡi cong lên chạm lợi cho /l/ cuối.',
  },
  {
    id: 'mp_r_z',
    contrastLabel: '/r/ vs /z/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'right', ipa: '/raɪt/', meaningVi: 'đúng / bên phải' },
    right: { word: 'rise', ipa: '/raɪz/', meaningVi: 'tăng lên / mọc' },
    articulationTipVi:
      '/r/ Tiếng Anh cuộn đầu lưỡi vào trong (KHÔNG chạm vòm miệng, KHÔNG rung); /z/ là âm xát rung cổ họng giống ong kêu.',
    vietnameseTrapVi:
      'Tránh đọc /r/ thành "d/z" tiếng Việt miền Bắc khiến "read" nghe giống "zeed", và nhớ phân biệt âm cuối /-t/ vs /-z/.',
  },
  {
    id: 'mp_final_s_z',
    contrastLabel: '/-s/ vs /-z/',
    category: 'Âm cuối (Final Sounds)',
    left: { word: 'ice', ipa: '/aɪs/', meaningVi: 'nước đá' },
    right: { word: 'eyes', ipa: '/aɪz/', meaningVi: 'đôi mắt' },
    articulationTipVi:
      'Trước âm hữu thanh /-z/, nguyên âm đứng trước được kéo dài hơn rõ rệt ("eyes" dài hơn "ice") và cổ họng rung nhẹ ở cuối.',
    vietnameseTrapVi:
      'Không phân biệt /-s/ và /-z/ làm mất dấu hiệu số nhiều và chia động từ ngôi thứ 3 số ít.',
  },
  {
    id: 'mp_dj_ch',
    contrastLabel: '/dʒ/ vs /tʃ/',
    category: 'Phụ âm dễ nhầm',
    left: { word: 'joke', ipa: '/dʒoʊk/', meaningVi: 'câu chuyện cười' },
    right: { word: 'choke', ipa: '/tʃoʊk/', meaningVi: 'nghẹn' },
    articulationTipVi:
      'Cùng khẩu hình chu môi: /tʃ/ vô thanh bật gió mạnh; /dʒ/ hữu thanh rung rõ dây thanh ngay từ đầu âm.',
    vietnameseTrapVi:
      'Đọc lẫn /dʒ/ và /tʃ/ làm "job" gần với "chop", hay "age" nghe như "H".',
  },
];

export const ENGLISH_CONNECTED_SPEECH: ConnectedSpeechRule[] = [
  {
    id: 'cs_schwa',
    code: 'QUY LUẬT 01 · SCHWA',
    titleVi: 'Âm Lướt Schwa /ə/ — Linh hồn của Nhịp điệu Tiếng Anh',
    titleEn: 'The Schwa Sound in Unstressed Syllables',
    ipaTag: '/ə/',
    summaryVi:
      'Mọi nguyên âm (a, e, i, o, u) khi rơi vào âm tiết KHÔNG nhấn trọng âm đều có xu hướng rút gọn về âm /ə/ ngắn và nhẹ. Đây là lý do người bản xứ nói rất nhanh nhưng vẫn cực kỳ rõ ý.',
    vietnameseTipVi:
      'Người Việt thường đọc nặng đều mọi âm tiết (VD: "pho-to-gra-phy"). Hãy chỉ nhấn 1 âm tiết chính và lướt nhẹ các âm còn lại về /ə/: phə-TO-grə-phy.',
    examples: [
      { writtenEn: 'a bout · sup port · pho tog ra phy', spokenCue: 'ə-BAUT · sə-PORT · fə-TOG-rə-fi', meaningVi: 'về · hỗ trợ · nhiếp ảnh' },
      { writtenEn: 'We need a cup of water.', spokenCue: 'We need ə cup əv water.', meaningVi: 'Chúng tôi cần một cốc nước.' },
    ],
  },
  {
    id: 'cs_cv_linking',
    code: 'QUY LUẬT 02 · LINKING',
    titleVi: 'Nối Phụ âm Cuối sang Nguyên âm Đầu (C → V Linking)',
    titleEn: 'Consonant-to-Vowel Linking',
    ipaTag: 'C + V',
    summaryVi:
      'Khi một từ kết thúc bằng phụ âm và từ kế tiếp bắt đầu bằng nguyên âm, người bản xứ nối liền chúng như một từ duy nhất mà không ngắt hơi ở giữa.',
    vietnameseTipVi:
      'Khi nghe "tur-ni-toff", đừng tưởng đó là từ mới — đó chính là "turn it off" được nối liền phụ âm sang nguyên âm!',
    examples: [
      { writtenEn: 'Turn it off right away.', spokenCue: 'Tur-ni-toff righ-tə-way.', meaningVi: 'Tắt nó đi ngay lập tức.' },
      { writtenEn: 'Check out an article.', spokenCue: 'Che-kout ə-nar-ticle.', meaningVi: 'Xem qua một bài báo.' },
    ],
  },
  {
    id: 'cs_flap_t',
    code: 'QUY LUẬT 03 · FLAP T',
    titleVi: 'Âm /t/ Biến Thành /ɾ/ Giữa Hai Nguyên Âm (Giọng Mỹ)',
    titleEn: 'American Flap T',
    ipaTag: '/t/ → /ɾ/',
    summaryVi:
      'Trong tiếng Anh-Mỹ, khi chữ "t" hoặc "tt" nằm giữa hai nguyên âm (và âm sau không nhấn trọng âm), lưỡi chỉ chạm nhẹ 1 nhịp vào lợi trên nghe gần giống âm "đ" rất nhẹ.',
    vietnameseTipVi:
      'Nếu bạn chỉ quen nghe "wa-tơ", khi nghe người Mỹ nói "wa-đer" (water) hay "be-đer" (better) sẽ bị bất ngờ. Luyện tai nhận ra Flap T giúp tăng mạnh điểm nghe!',
    examples: [
      { writtenEn: 'Water is better when it is cold.', spokenCue: 'Wa-der is be-der when i-dis cold.', meaningVi: 'Nước uống ngon hơn khi lạnh.' },
      { writtenEn: 'What a great idea!', spokenCue: 'Wha-də grea-tidea!', meaningVi: 'Thật là một ý tưởng tuyệt vời!' },
    ],
  },
  {
    id: 'cs_elision',
    code: 'QUY LUẬT 04 · ELISION',
    titleVi: 'Nuốt Âm /t/ và /d/ Giữa Ba Phụ Âm',
    titleEn: 'Consonant Cluster Elision',
    ipaTag: '-t/-d ∅',
    summaryVi:
      'Khi /t/ hoặc /d/ bị kẹp giữa hai phụ âm khác (tạo cụm 3 phụ âm liên tiếp), người nói tự nhiên lược bỏ nó để khẩu hình không bị khựng.',
    vietnameseTipVi:
      'Đừng cố phát âm quá cứng "next week" thành "nek-st-tu-wik"; người bản xứ đọc mượt thành "neks week".',
    examples: [
      { writtenEn: 'Next week we meet my old friend.', spokenCue: 'Neks week we meet my ol friend.', meaningVi: 'Tuần tới chúng ta gặp người bạn cũ của tôi.' },
      { writtenEn: 'Must be a good plan.', spokenCue: 'Mus be a good plan.', meaningVi: 'Chắc hẳn là một kế hoạch tốt.' },
    ],
  },
  {
    id: 'cs_assimilation',
    code: 'QUY LUẬT 05 · ASSIMILATION',
    titleVi: 'Đồng Hóa Âm Khi Gặp "you" (/t+j/ → /tʃ/, /d+j/ → /dʒ/)',
    titleEn: 'Yod Coalescence & Assimilation',
    ipaTag: 'd+y → /dʒ/',
    summaryVi:
      'Trong hội thoại tự nhiên, âm cuối /d/ gặp "you" biến thành /dʒ/ ("didja"), còn /t/ gặp "you" biến thành /tʃ/ ("woncha", "doncha").',
    vietnameseTipVi:
      'Đây là hiện tượng xuất hiện dày đặc trong phim, podcast và giao tiếp công sở thân mật — nhận diện được sẽ nghe cực kỳ nhàn.',
    examples: [
      { writtenEn: 'Did you figure it out?', spokenCue: 'Di-jə fi-gyə-ri-tout?', meaningVi: 'Cậu đã tìm ra cách giải chưa?' },
      { writtenEn: 'Could you clarify that point?', spokenCue: 'Cou-jə clarify that point?', meaningVi: 'Bạn có thể làm rõ ý đó được không?' },
    ],
  },
  {
    id: 'cs_weak_forms',
    code: 'QUY LUẬT 06 · WEAK FORMS',
    titleVi: 'Dạng Yếu Của Từ Chức Năng (to, for, of, and, can)',
    titleEn: 'Weak Forms of Function Words',
    ipaTag: 'Strong vs Weak',
    summaryVi:
      'Khoảng 40 từ chức năng ngắn (giới từ, liên từ, trợ động từ) gần như KHÔNG BAO GIỜ đọc đầy đủ trong câu bình thường, để nhường năng lượng cho danh từ và động từ chính.',
    vietnameseTipVi:
      'Trong câu khẳng định "I can do it", "can" đọc lướt là /kən/ (I kən DO it); còn "can’t" luôn được nhấn rõ nguyên âm căng!',
    examples: [
      { writtenEn: 'I can explain it for you in two minutes.', spokenCue: 'I kən explain it fər you in two minutes.', meaningVi: 'Tôi có thể giải thích cho bạn trong hai phút.' },
      { writtenEn: 'Black and white, day to night.', spokenCue: 'Black ən white, day tə night.', meaningVi: 'Đen và trắng, ngày sang đêm.' },
    ],
  },
];

export const ENGLISH_ROOT_FAMILIES_EXTRA: RootFamilyEntry[] = [
  {
    id: 'root_bio',
    root: 'bio',
    origin: 'Greek',
    coreMeaningVi: 'Sự sống, sinh học',
    visualLogicVi: 'Từ Hy Lạp "bios" (cuộc sống). Xuất hiện khắp các bài đọc y sinh, môi trường và tiểu sử.',
    derivedWords: [
      { word: 'biology', breakdown: 'bio (sự sống) + logy (khoa học)', meaningVi: 'sinh học' },
      { word: 'bioluminescence', breakdown: 'bio + lumen (ánh sáng)', meaningVi: 'phát quang sinh học' },
      { word: 'antibiotic', breakdown: 'anti (chống) + bio + tic', meaningVi: 'kháng sinh' },
      { word: 'biography', breakdown: 'bio + graph (viết)', meaningVi: 'tiểu sử' },
    ],
  },
  {
    id: 'root_geo',
    root: 'geo',
    origin: 'Greek',
    coreMeaningVi: 'Trái Đất, địa cầu',
    visualLogicVi: 'Từ Hy Lạp "gē" (Trái Đất). Mở khóa nhóm từ địa lý, địa chất và năng lượng địa nhiệt.',
    derivedWords: [
      { word: 'geography', breakdown: 'geo + graph (vẽ/mô tả)', meaningVi: 'địa lý học' },
      { word: 'geology', breakdown: 'geo + logy (nghiên cứu)', meaningVi: 'địa chất học' },
      { word: 'geothermal', breakdown: 'geo + therm (nhiệt)', meaningVi: 'địa nhiệt' },
      { word: 'geometry', breakdown: 'geo + metry (đo đạc)', meaningVi: 'hình học' },
    ],
  },
  {
    id: 'root_therm',
    root: 'therm',
    origin: 'Greek',
    coreMeaningVi: 'Nhiệt độ, sức nóng',
    visualLogicVi: 'Gốc "thermos" (nóng). Gặp liên tục trong vật lý nhiệt, thời tiết và sinh học thân nhiệt.',
    derivedWords: [
      { word: 'thermometer', breakdown: 'therm + meter (đo)', meaningVi: 'nhiệt kế' },
      { word: 'thermostat', breakdown: 'therm + stat (giữ ổn định)', meaningVi: 'bộ điều nhiệt' },
      { word: 'thermal', breakdown: 'therm + al', meaningVi: 'thuộc về nhiệt' },
      { word: 'hypothermia', breakdown: 'hypo (thấp) + therm', meaningVi: 'hạ thân nhiệt' },
    ],
  },
  {
    id: 'root_photo',
    root: 'photo / phos',
    origin: 'Greek',
    coreMeaningVi: 'Ánh sáng',
    visualLogicVi: 'Gốc "phōs" (ánh sáng). Rất quen thuộc trong quang hợp, vật lý lượng tử và nhiếp ảnh.',
    derivedWords: [
      { word: 'photosynthesis', breakdown: 'photo + syn (hợp) + thesis', meaningVi: 'quang hợp' },
      { word: 'photon', breakdown: 'photo + on (hạt)', meaningVi: 'hạt ánh sáng (photon)' },
      { word: 'photograph', breakdown: 'photo + graph (ghi lại)', meaningVi: 'bức ảnh' },
      { word: 'phosphorus', breakdown: 'phos + phorus (mang)', meaningVi: 'phốt pho (phát sáng)' },
    ],
  },
  {
    id: 'root_chron',
    root: 'chron',
    origin: 'Greek',
    coreMeaningVi: 'Thời gian',
    visualLogicVi: 'Gốc "khronos" (thời gian). Dùng để diễn đạt trình tự, đồng bộ hóa và bệnh mãn tính.',
    derivedWords: [
      { word: 'chronological', breakdown: 'chron + log + ical', meaningVi: 'theo trình tự thời gian' },
      { word: 'synchronize', breakdown: 'syn (cùng) + chron + ize', meaningVi: 'đồng bộ hóa' },
      { word: 'chronic', breakdown: 'chron + ic (kéo dài)', meaningVi: 'mãn tính, kéo dài' },
      { word: 'chronicle', breakdown: 'chron + icle', meaningVi: 'biên niên sử' },
    ],
  },
  {
    id: 'root_psych',
    root: 'psych',
    origin: 'Greek',
    coreMeaningVi: 'Tâm trí, tinh thần',
    visualLogicVi: 'Gốc "psykhē" (tâm hồn, trí óc). Nền tảng của toàn bộ từ vựng tâm lý học và hành vi.',
    derivedWords: [
      { word: 'psychology', breakdown: 'psych + logy', meaningVi: 'tâm lý học' },
      { word: 'psychological', breakdown: 'psych + logical', meaningVi: 'thuộc tâm lý' },
      { word: 'psychiatrist', breakdown: 'psych + iatros (bác sĩ)', meaningVi: 'bác sĩ tâm thần' },
      { word: 'psyche', breakdown: 'psych + e', meaningVi: 'tâm thức, tinh thần' },
    ],
  },
  {
    id: 'root_graph',
    root: 'graph / gram',
    origin: 'Greek',
    coreMeaningVi: 'Viết, vẽ, ghi chép',
    visualLogicVi: 'Gốc "graphein" (viết/vẽ). Xuất hiện trong biểu đồ, đoạn văn, thiết kế đồ họa và địa chấn.',
    derivedWords: [
      { word: 'paragraph', breakdown: 'para (bên cạnh) + graph', meaningVi: 'đoạn văn' },
      { word: 'diagram', breakdown: 'dia (xuyên qua) + gram', meaningVi: 'sơ đồ, biểu đồ' },
      { word: 'graphics', breakdown: 'graph + ics', meaningVi: 'đồ họa' },
      { word: 'seismograph', breakdown: 'seismo (rung) + graph', meaningVi: 'máy đo địa chấn' },
    ],
  },
  {
    id: 'root_log',
    root: 'log / logy',
    origin: 'Greek',
    coreMeaningVi: 'Lời nói, lý lẽ, ngành khoa học',
    visualLogicVi: 'Gốc "logos" (từ ngữ / lý trí). Hậu tố "-logy" chỉ tên hầu hết các ngành khoa học.',
    derivedWords: [
      { word: 'logic', breakdown: 'log + ic', meaningVi: 'tư duy logic' },
      { word: 'dialogue', breakdown: 'dia (hai bên) + logue', meaningVi: 'hội thoại' },
      { word: 'analogy', breakdown: 'ana (tương ứng) + logy', meaningVi: 'phép so sánh tương đồng' },
      { word: 'technology', breakdown: 'techno (kỹ thuật) + logy', meaningVi: 'công nghệ' },
    ],
  },
  {
    id: 'root_vis',
    root: 'vis / vid',
    origin: 'Latin',
    coreMeaningVi: 'Nhìn thấy, thị giác',
    visualLogicVi: 'Gốc "videre" (nhìn). Tạo nên từ vựng về bằng chứng, tầm nhìn và giám sát.',
    derivedWords: [
      { word: 'visible', breakdown: 'vis + ible', meaningVi: 'có thể nhìn thấy' },
      { word: 'evidence', breakdown: 'e (ra ngoài) + vid + ence', meaningVi: 'bằng chứng rõ ràng' },
      { word: 'supervise', breakdown: 'super (từ trên) + vise', meaningVi: 'giám sát' },
      { word: 'revise', breakdown: 're (lại) + vise', meaningVi: 'xem lại, ôn tập' },
    ],
  },
  {
    id: 'root_aud',
    root: 'aud',
    origin: 'Latin',
    coreMeaningVi: 'Nghe, âm thanh',
    visualLogicVi: 'Gốc "audire" (nghe). Dễ nhận ra trong âm thanh, khán giả và kiểm toán (nghe báo cáo).',
    derivedWords: [
      { word: 'audible', breakdown: 'aud + ible', meaningVi: 'có thể nghe thấy' },
      { word: 'audience', breakdown: 'aud + ience', meaningVi: 'khán thính giả' },
      { word: 'audio', breakdown: 'aud + io', meaningVi: 'âm thanh' },
      { word: 'audit', breakdown: 'aud + it', meaningVi: 'kiểm toán, rà soát' },
    ],
  },
  {
    id: 'root_port',
    root: 'port',
    origin: 'Latin',
    coreMeaningVi: 'Mang vác, vận chuyển',
    visualLogicVi: 'Gốc "portare" (mang). Thêm tiền tố hướng đi là có ngay xuất/nhập khẩu, hỗ trợ, di động.',
    derivedWords: [
      { word: 'transport', breakdown: 'trans (qua) + port', meaningVi: 'vận chuyển' },
      { word: 'portable', breakdown: 'port + able', meaningVi: 'gọn nhẹ, mang đi được' },
      { word: 'support', breakdown: 'sub (dưới) + port (đỡ)', meaningVi: 'hỗ trợ, nâng đỡ' },
      { word: 'export', breakdown: 'ex (ra) + port', meaningVi: 'xuất khẩu' },
    ],
  },
  {
    id: 'root_fer',
    root: 'fer',
    origin: 'Latin',
    coreMeaningVi: 'Mang theo, chuyển giao, tạo ra',
    visualLogicVi: 'Gốc "ferre" (mang/chuyển). Cực kỳ phổ biến trong ngôn ngữ suy luận và học thuật.',
    derivedWords: [
      { word: 'transfer', breakdown: 'trans (sang) + fer', meaningVi: 'chuyển giao' },
      { word: 'infer', breakdown: 'in (vào) + fer', meaningVi: 'suy luận ra' },
      { word: 'prefer', breakdown: 'pre (trước) + fer', meaningVi: 'ưa thích hơn' },
      { word: 'differ', breakdown: 'dif (tách) + fer', meaningVi: 'khác biệt' },
    ],
  },
  {
    id: 'root_mit',
    root: 'mit / miss',
    origin: 'Latin',
    coreMeaningVi: 'Gửi đi, phát ra, thả ra',
    visualLogicVi: 'Gốc "mittere" (gửi). Xuất hiện dày đặc trong truyền tín hiệu, khí thải và sứ mệnh.',
    derivedWords: [
      { word: 'transmit', breakdown: 'trans (xuyên qua) + mit', meaningVi: 'truyền dẫn (tín hiệu)' },
      { word: 'emit', breakdown: 'e (ra ngoài) + mit', meaningVi: 'phát ra, thải ra' },
      { word: 'submit', breakdown: 'sub (dưới) + mit', meaningVi: 'nộp bài, trình lên' },
      { word: 'mission', breakdown: 'miss + ion', meaningVi: 'sứ mệnh, nhiệm vụ' },
    ],
  },
  {
    id: 'root_scrib',
    root: 'scrib / script',
    origin: 'Latin',
    coreMeaningVi: 'Viết, ghi lại',
    visualLogicVi: 'Gốc "scribere" (viết). Phân biệt dễ dàng giữa mô tả, kê đơn và đăng ký theo dõi.',
    derivedWords: [
      { word: 'describe', breakdown: 'de (xuống) + scribe', meaningVi: 'mô tả' },
      { word: 'prescribe', breakdown: 'pre (trước) + scribe', meaningVi: 'kê đơn, quy định' },
      { word: 'subscribe', breakdown: 'sub (ký dưới) + scribe', meaningVi: 'đăng ký theo dõi' },
      { word: 'transcript', breakdown: 'trans (chuyển) + script', meaningVi: 'bản chép lời thoại' },
    ],
  },
  {
    id: 'root_meter',
    root: 'metr / meter',
    origin: 'Greek',
    coreMeaningVi: 'Đo lường, kích thước',
    visualLogicVi: 'Gốc Hy Lạp "metron" (thước đo). Cực kỳ thông dụng trong toán học, khí tượng và kỹ thuật.',
    derivedWords: [
      { word: 'diameter', breakdown: 'dia (xuyên qua) + meter', meaningVi: 'đường kính' },
      { word: 'barometer', breakdown: 'baro (áp suất) + meter', meaningVi: 'khí áp kế' },
      { word: 'symmetry', breakdown: 'sym (cùng) + metry', meaningVi: 'tính đối xứng' },
      { word: 'metric', breakdown: 'metr + ic', meaningVi: 'chỉ số đo lường / hệ mét' },
    ],
  },
  {
    id: 'root_duc',
    root: 'duc / duct',
    origin: 'Latin',
    coreMeaningVi: 'Dẫn dắt, truyền dẫn',
    visualLogicVi: 'Gốc "ducere" (dẫn). Dùng cho cả dây dẫn điện (conductor) lẫn giáo dục (educate = dẫn dắt năng lực ra).',
    derivedWords: [
      { word: 'conduct', breakdown: 'con + duct', meaningVi: 'dẫn điện / tiến hành' },
      { word: 'produce', breakdown: 'pro (ra trước) + duce', meaningVi: 'sản xuất, tạo ra' },
      { word: 'reduce', breakdown: 're (lùi lại) + duce', meaningVi: 'cắt giảm' },
      { word: 'deduce', breakdown: 'de (từ xuống) + duce', meaningVi: 'suy diễn logic' },
    ],
  },
  {
    id: 'root_fac',
    root: 'fac / fact / fect',
    origin: 'Latin',
    coreMeaningVi: 'Làm, chế tạo, tác động',
    visualLogicVi: 'Gốc "facere" (làm). Xuất hiện trong sản xuất (manufacture), hiệu quả (effective) và yếu tố (factor).',
    derivedWords: [
      { word: 'manufacture', breakdown: 'manu (tay) + fact + ure', meaningVi: 'sản xuất, chế tạo' },
      { word: 'effective', breakdown: 'ef (ra) + fect + ive', meaningVi: 'hiệu quả' },
      { word: 'factor', breakdown: 'fact + or', meaningVi: 'yếu tố, nhân tố' },
      { word: 'artifact', breakdown: 'arti (kỹ nghệ) + fact', meaningVi: 'hiện vật, tạo tác' },
    ],
  },
  {
    id: 'root_gen',
    root: 'gen',
    origin: 'Greek',
    coreMeaningVi: 'Sinh ra, tạo ra, nguồn gốc',
    visualLogicVi: 'Gốc Hy Lạp "genos" (sinh trưởng/nguồn gốc). Từ tạo điện (generate) đến di truyền học (genetics) và khí oxy (oxygen).',
    derivedWords: [
      { word: 'generate', breakdown: 'gen + erate', meaningVi: 'tạo ra, phát sinh' },
      { word: 'genetics', breakdown: 'gen + etics', meaningVi: 'di truyền học' },
      { word: 'oxygen', breakdown: 'oxy (axit) + gen (tạo ra)', meaningVi: 'khí oxy' },
      { word: 'generation', breakdown: 'gen + eration', meaningVi: 'thế hệ' },
    ],
  },
  {
    id: 'root_pos',
    root: 'pos / pon',
    origin: 'Latin',
    coreMeaningVi: 'Đặt, bố trí, đề xuất',
    visualLogicVi: 'Gốc "ponere" (đặt xuống). Dùng trong thành phần cấu tạo (component), đề xuất (propose) và giả thuyết.',
    derivedWords: [
      { word: 'component', breakdown: 'com (cùng) + pon + ent', meaningVi: 'thành phần, linh kiện' },
      { word: 'propose', breakdown: 'pro (trước) + pose', meaningVi: 'đề xuất' },
      { word: 'expose', breakdown: 'ex (ra ngoài) + pose', meaningVi: 'phơi bày, tiếp xúc' },
      { word: 'compose', breakdown: 'com + pose', meaningVi: 'cấu thành, soạn thảo' },
    ],
  },
  {
    id: 'root_rupt',
    root: 'rupt',
    origin: 'Latin',
    coreMeaningVi: 'Phá vỡ, bùng nổ, đứt đoạn',
    visualLogicVi: 'Gốc "rumpere" (vỡ toang). Rất trực quan trong núi lửa phun trào (erupt) hay gián đoạn (disrupt).',
    derivedWords: [
      { word: 'erupt', breakdown: 'e (ra ngoài) + rupt', meaningVi: 'phun trào (núi lửa)' },
      { word: 'disrupt', breakdown: 'dis (tách vỡ) + rupt', meaningVi: 'làm gián đoạn, đột phá' },
      { word: 'interrupt', breakdown: 'inter (xen giữa) + rupt', meaningVi: 'ngắt lời, cắt ngang' },
      { word: 'abrupt', breakdown: 'ab (đứt) + rupt', meaningVi: 'đột ngột' },
    ],
  },
  {
    id: 'root_grad',
    root: 'grad / gress',
    origin: 'Latin',
    coreMeaningVi: 'Bước đi, bậc thang, mức độ',
    visualLogicVi: 'Gốc "gradi" (bước). Liên kết trực tiếp giữa tiến bộ (progress), từng bước (gradual) và cấp độ (grade).',
    derivedWords: [
      { word: 'progress', breakdown: 'pro (tiến tới) + gress', meaningVi: 'tiến bộ, tiến triển' },
      { word: 'gradual', breakdown: 'grad + ual', meaningVi: 'dần dần, từng bước' },
      { word: 'degrade', breakdown: 'de (xuống) + grade', meaningVi: 'suy thoái, xuống cấp' },
      { word: 'upgrade', breakdown: 'up + grade', meaningVi: 'nâng cấp' },
    ],
  },
  {
    id: 'root_mot',
    root: 'mot / mov / mob',
    origin: 'Latin',
    coreMeaningVi: 'Chuyển động, thúc đẩy',
    visualLogicVi: 'Gốc "movere" (di chuyển). Dùng từ động cơ vật lý (motor) đến động lực tâm lý (motivate) và cảm xúc (emotion).',
    derivedWords: [
      { word: 'motion', breakdown: 'mot + ion', meaningVi: 'sự chuyển động' },
      { word: 'motivate', breakdown: 'mot + ivate', meaningVi: 'tạo động lực' },
      { word: 'emotion', breakdown: 'e (ra) + motion', meaningVi: 'cảm xúc' },
      { word: 'promote', breakdown: 'pro (lên trước) + mote', meaningVi: 'thúc đẩy, thăng tiến' },
    ],
  },
  {
    id: 'root_form',
    root: 'form',
    origin: 'Latin',
    coreMeaningVi: 'Hình dáng, khuôn mẫu',
    visualLogicVi: 'Gốc "forma" (hình dạng). Chỉ cần đổi tiền tố sẽ có biến đổi (transform), cải cách (reform), thông tin (inform).',
    derivedWords: [
      { word: 'transform', breakdown: 'trans (chuyển) + form', meaningVi: 'biến đổi hoàn toàn' },
      { word: 'uniform', breakdown: 'uni (một) + form', meaningVi: 'đồng nhất / đồng phục' },
      { word: 'reform', breakdown: 're (lại) + form', meaningVi: 'cải cách' },
      { word: 'format', breakdown: 'form + at', meaningVi: 'định dạng' },
    ],
  },
  {
    id: 'root_fin',
    root: 'fin',
    origin: 'Latin',
    coreMeaningVi: 'Ranh giới, điểm kết thúc',
    visualLogicVi: 'Gốc "finis" (giới hạn). Định nghĩa (define) nghĩa gốc là "vẽ ranh giới rõ ràng cho một khái niệm".',
    derivedWords: [
      { word: 'define', breakdown: 'de + fine (vẽ ranh giới)', meaningVi: 'định nghĩa' },
      { word: 'finite', breakdown: 'fin + ite', meaningVi: 'hữu hạn' },
      { word: 'infinite', breakdown: 'in (không) + fin + ite', meaningVi: 'vô hạn' },
      { word: 'refine', breakdown: 're + fine', meaningVi: 'tinh chỉnh, lọc tinh' },
    ],
  },
  {
    id: 'root_ten',
    root: 'ten / tain / tin',
    origin: 'Latin',
    coreMeaningVi: 'Giữ chặt, duy trì, chứa đựng',
    visualLogicVi: 'Gốc "tenere" (giữ). Cực kỳ quan trọng trong học thuật: sustain (duy trì bền vững), retain (ghi nhớ), contain (chứa).',
    derivedWords: [
      { word: 'contain', breakdown: 'con (cùng) + tain', meaningVi: 'chứa đựng' },
      { word: 'maintain', breakdown: 'main (tay) + tain', meaningVi: 'duy trì, bảo trì' },
      { word: 'retain', breakdown: 're (lại) + tain', meaningVi: 'giữ lại, ghi nhớ' },
      { word: 'sustain', breakdown: 'sus (từ dưới) + tain', meaningVi: 'duy trì bền vững' },
    ],
  },
  {
    id: 'root_ven',
    root: 'ven / vent',
    origin: 'Latin',
    coreMeaningVi: 'Đi tới, xuất hiện',
    visualLogicVi: 'Gốc "venire" (đến). Ngăn ngừa (prevent = đi chặn trước), phát minh (invent = đi tới gặp ý tưởng mới).',
    derivedWords: [
      { word: 'prevent', breakdown: 'pre (trước) + vent', meaningVi: 'ngăn ngừa' },
      { word: 'invent', breakdown: 'in (vào) + vent', meaningVi: 'phát minh' },
      { word: 'intervene', breakdown: 'inter (giữa) + vene', meaningVi: 'can thiệp' },
      { word: 'event', breakdown: 'e (ra) + vent', meaningVi: 'sự kiện' },
    ],
  },
  {
    id: 'root_cur',
    root: 'cur / curs / cour',
    origin: 'Latin',
    coreMeaningVi: 'Chạy, dòng chảy, xảy ra',
    visualLogicVi: 'Gốc "currere" (chạy). Dùng cho dòng điện (current), tiền tệ lưu thông (currency) và sự lặp lại (recur).',
    derivedWords: [
      { word: 'current', breakdown: 'cur + ent', meaningVi: 'dòng chảy / dòng điện / hiện tại' },
      { word: 'occur', breakdown: 'oc (tới) + cur', meaningVi: 'xảy ra' },
      { word: 'recur', breakdown: 're (lại) + cur', meaningVi: 'tái diễn, lặp lại' },
      { word: 'precursor', breakdown: 'pre (trước) + curs + or', meaningVi: 'tiền thân, dấu hiệu báo trước' },
    ],
  },
  {
    id: 'root_pend',
    root: 'pend / pens',
    origin: 'Latin',
    coreMeaningVi: 'Treo lên, cân nhắc, chi trả',
    visualLogicVi: 'Gốc "pendere" (treo/cân). Phụ thuộc (depend = treo vào cái khác), tạm dừng (suspend = treo lơ lửng).',
    derivedWords: [
      { word: 'depend', breakdown: 'de (từ) + pend (treo)', meaningVi: 'phụ thuộc' },
      { word: 'suspend', breakdown: 'sus (dưới) + pend', meaningVi: 'tạm ngừng, lơ lửng' },
      { word: 'compensate', breakdown: 'com + pens + ate', meaningVi: 'bù đắp, đền bù' },
      { word: 'pendulum', breakdown: 'pend + ulum', meaningVi: 'con lắc' },
    ],
  },
  {
    id: 'root_morph',
    root: 'morph',
    origin: 'Greek',
    coreMeaningVi: 'Hình thái, cấu trúc biến hình',
    visualLogicVi: 'Gốc "morphē" (hình dạng). Rất hữu ích trong sinh học, địa chất và ngôn ngữ học (morpheme = hình vị).',
    derivedWords: [
      { word: 'morpheme', breakdown: 'morph + eme', meaningVi: 'hình vị gốc từ' },
      { word: 'metamorphosis', breakdown: 'meta (biến) + morph', meaningVi: 'sự biến thái (sâu → bướm)' },
      { word: 'amorphous', breakdown: 'a (không) + morph', meaningVi: 'vô định hình' },
      { word: 'morphology', breakdown: 'morph + logy', meaningVi: 'hình thái học' },
    ],
  },
  {
    id: 'root_hydro',
    root: 'hydr / aqua',
    origin: 'Greek',
    coreMeaningVi: 'Nước, chất lỏng',
    visualLogicVi: 'Gốc Hy Lạp "hydōr" & Latin "aqua" (nước). Gặp trong thủy điện, mất nước, và thủy sinh.',
    derivedWords: [
      { word: 'hydrogen', breakdown: 'hydro + gen (sinh ra)', meaningVi: 'khí hydro (chất tạo nước)' },
      { word: 'dehydrate', breakdown: 'de (mất) + hydr + ate', meaningVi: 'mất nước' },
      { word: 'aquatic', breakdown: 'aqua + tic', meaningVi: 'thuộc thủy sinh, sống dưới nước' },
      { word: 'hydraulic', breakdown: 'hydr + aulic', meaningVi: 'thủy lực' },
    ],
  },
];
