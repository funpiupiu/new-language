import type { EnglishLessonUnit } from '@core/domain/types';

export const ENGLISH_LESSONS_CLUSTER_3: EnglishLessonUnit[] = [
  {
    id: 'en-b2-u9',
    order: 9,
    code: 'CEFR B1+ · UNIT 09',
    levelCode: 'B1+',
    titleVi: 'Khoa học Cơ thể & Câu Bị động Khách quan',
    titleEn: 'Body Science & Objective Passive Voice',
    subtitleVi:
      'Làm chủ câu bị động trong văn phong khoa học ("melatonin is delayed", "waves are compressed") để đặt trọng tâm vào quy trình thay vì người thực hiện.',
    estimatedMinutes: 16,
    status: 'available',
    objectives: [
      'Dùng đúng câu bị động khoa học (is/are + V3/ed) để mô tả cơ chế sinh học và vật lý.',
      'Phân biệt khi nào nên dùng Chủ động (người/tác nhân rõ ràng) vs Bị động (trọng tâm là hiện tượng).',
      'Vận dụng 4 cụm từ học thuật: receptor, fatigue, encode, trigger a reaction.',
    ],
    focusCalloutVi:
      'Trong báo chí khoa học (Nature, Economist, Scientific American), câu bị động không hề rườm rà — nó giúp đưa đối tượng chính (melatonin, sound waves, memories) lên đầu câu để mạch đọc cực kỳ liền lạc.',
    dialogue: [
      {
        speaker: 'DR. LAN',
        speakerRole: 'Sleep Researcher',
        fullText: 'When bright blue light hits your retina at midnight, melatonin release is delayed by up to two hours.',
        translationVi:
          'Khi ánh sáng xanh mạnh chiếu vào võng mạc lúc nửa đêm, quá trình tiết melatonin bị trì hoãn tới hai giờ đồng hồ.',
        segments: [
          { text: 'When' }, { text: 'bright' }, { text: 'blue' }, { text: 'light' },
          { text: 'hits' }, { text: 'your' }, { text: 'retina' }, { text: 'at' },
          { text: 'midnight' }, { text: ',', isPunctuation: true }, { text: 'melatonin' },
          { text: 'release' }, { text: 'is' }, { text: 'delayed' }, { text: 'by' },
          { text: 'up' }, { text: 'to' }, { text: 'two' }, { text: 'hours' }, { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'KHOA',
        speakerRole: 'Learner',
        fullText: 'So even if I fall asleep quickly, is deep memory consolidation still disrupted by late screens?',
        translationVi:
          'Vậy ngay cả khi em ngủ nhanh, quá trình củng cố trí nhớ sâu vẫn bị màn hình khuya làm gián đoạn sao ạ?',
        segments: [
          { text: 'So' }, { text: 'even' }, { text: 'if' }, { text: 'I' },
          { text: 'fall' }, { text: 'asleep' }, { text: 'quickly' }, { text: ',', isPunctuation: true },
          { text: 'is' }, { text: 'deep' }, { text: 'memory' }, { text: 'consolidation' },
          { text: 'still' }, { text: 'disrupted' }, { text: 'by' }, { text: 'late' },
          { text: 'screens' }, { text: '?', isPunctuation: true },
        ],
      },
      {
        speaker: 'DR. LAN',
        speakerRole: 'Sleep Researcher',
        fullText: 'Yes. New vocabulary is encoded far less efficiently when sleep receptors are blocked by residual caffeine or midnight glare.',
        translationVi:
          'Đúng vậy. Từ vựng mới được mã hóa kém hiệu quả hơn nhiều khi các thụ thể giấc ngủ bị chặn bởi caffeine tồn dư hoặc ánh sáng chói lúc nửa đêm.',
        segments: [
          { text: 'Yes' }, { text: '.', isPunctuation: true }, { text: 'New' },
          { text: 'vocabulary' }, { text: 'is' },
          { text: 'encoded', ipa: '/ɪnˈkoʊdɪd/', vocabId: 'en_encode' },
          { text: 'far' }, { text: 'less' }, { text: 'efficiently' }, { text: 'when' },
          { text: 'sleep' }, { text: 'receptors', ipa: '/rɪˈsep.tərz/', vocabId: 'en_receptor' },
          { text: 'are' }, { text: 'blocked' }, { text: 'by' }, { text: 'residual' },
          { text: 'caffeine' }, { text: 'or' }, { text: 'midnight' }, { text: 'glare' },
          { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_receptor', 'en_encode', 'en_fatigue', 'en_trigger_reaction'],
    grammar: [
      {
        id: 'en-g-u9-passive',
        titleVi: 'Câu Bị động Khoa học (Process-Focused Passive)',
        timelineType: 'present_simple',
        timelineCaptionVi: 'Đưa đối tượng chịu tác động lên đầu câu để giữ mạch chủ đề xuyên suốt đoạn văn khoa học.',
        formulaBlocks: [
          { label: 'Process / Subject', accent: true },
          { label: '+ is / are' },
          { label: '+ Past Participle (V3)', accent: true },
          { label: '(+ by agent)' },
        ],
        explanationVi:
          'Khi mô tả quy trình (sóng âm bị nén, ký ức được mã hóa, khí CO₂ được hấp thụ), dùng Present Simple Passive giúp câu văn khách quan, học thuật và chuẩn B2.',
        contrastiveNoteVi:
          'Người Việt hay thiếu động từ "to be" trong câu bị động (sai: "Melatonin delayed by blue light" → đúng: "Melatonin IS delayed by blue light").',
        examples: [
          {
            sentenceEn: 'Sound waves are compressed as an ambulance approaches you.',
            translationVi: 'Các sóng âm bị nén lại khi một chiếc xe cứu thương tiến về phía bạn.',
            segments: [
              { text: 'Sound' }, { text: 'waves' }, { text: 'are' }, { text: 'compressed' },
              { text: 'as' }, { text: 'an' }, { text: 'ambulance' }, { text: 'approaches' },
              { text: 'you' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u9-1',
        promptVi: 'Chọn câu bị động khoa học ĐÚNG ngữ pháp:',
        options: [
          'Melatonin production is delayed by midnight blue light.',
          'Melatonin production delayed by midnight blue light.',
          'Melatonin production is delay by midnight blue light.',
        ],
        correctIndex: 0,
        explanationVi: 'Bị động Hiện tại Đơn bắt buộc có "is/are + V3/ed": "is delayed".',
      },
      {
        id: 'en-q-u9-2',
        promptVi: 'Hoàn thành câu: "During deep sleep, fragile short-term memories ___ into long-term storage."',
        options: ['are encoded', 'encode', 'are encoding', 'is encoded'],
        correctIndex: 0,
        explanationVi: 'Chủ ngữ số nhiều "memories" chịu tác động → "are encoded".',
      },
      {
        id: 'en-q-u9-3',
        promptVi: 'Vì sao văn phong khoa học thường ưu tiên câu bị động?',
        options: [
          'Để đặt trọng tâm vào quy trình/hiện tượng và giữ sự khách quan',
          'Để câu dài hơn và khó hiểu hơn',
          'Vì tiếng Anh không có câu chủ động trong khoa học',
        ],
        correctIndex: 0,
        explanationVi: 'Bị động giúp giữ chủ đề nhất quán và khách quan hóa quy trình tự nhiên.',
      },
    ],
  },
  {
    id: 'en-b2-u10',
    order: 10,
    code: 'CEFR B2 · UNIT 10',
    levelCode: 'B2',
    titleVi: 'Mệnh đề Quan hệ Rút gọn & Văn phong Súc tích',
    titleEn: 'Reduced Relative Clauses for Lucid Writing',
    subtitleVi:
      'Nâng cấp câu ghép dài dòng thành cụm danh từ gọn sắc chuẩn B2 ("gases trapped underground", "stars orbiting empty space").',
    estimatedMinutes: 16,
    status: 'available',
    objectives: [
      'Rút gọn mệnh đề quan hệ chủ động bằng V-ing ("stars that orbit" → "stars orbiting").',
      'Rút gọn mệnh đề quan hệ bị động bằng V3/ed ("gas that is trapped" → "gas trapped").',
      'Đọc hiểu trơn tru các câu báo chí/sách phi hư cấu dài mà không bị rối chủ ngữ chính.',
    ],
    focusCalloutVi:
      'Bí quyết đọc sách tiếng Anh B2–C1 không bị "lạc đường": nhận diện cụm V-ing / V3 bổ nghĩa đứng ngay sau danh từ để tách bạch nó với động từ chính của câu!',
    dialogue: [
      {
        speaker: 'ANNA',
        speakerRole: 'Editor',
        fullText: 'Look at this sentence: "Gas pulled toward a black hole spirals into a glowing disk." Notice how clean "pulled toward" sounds.',
        translationVi:
          'Nhìn câu này nhé: "Khí bị hút về phía hố đen xoáy vào một đĩa phát sáng." Thấy cụm rút gọn "pulled toward" gọn sắc thế nào không?',
        segments: [
          { text: 'Look' }, { text: 'at' }, { text: 'this' }, { text: 'sentence' },
          { text: ':', isPunctuation: true }, { text: 'Gas' }, { text: 'pulled' },
          { text: 'toward' }, { text: 'a' }, { text: 'black' }, { text: 'hole' },
          { text: 'spirals' }, { text: 'into' }, { text: 'a' }, { text: 'glowing' },
          { text: 'disk' }, { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'MINH',
        speakerRole: 'Curious Reader',
        fullText: 'Right! Instead of "gas that is pulled", dropping "that is" makes the structure far more lucid.',
        translationVi:
          'Đúng rồi! Thay vì "gas that is pulled", lược bỏ "that is" làm cấu trúc câu mạch lạc hơn hẳn.',
        segments: [
          { text: 'Right' }, { text: '!', isPunctuation: true }, { text: 'Instead' },
          { text: 'of' }, { text: 'gas' }, { text: 'that' }, { text: 'is' }, { text: 'pulled' },
          { text: ',', isPunctuation: true }, { text: 'dropping' }, { text: 'that' },
          { text: 'is' }, { text: 'makes' }, { text: 'the' },
          { text: 'structure', vocabId: 'en_structure' },
          { text: 'far' }, { text: 'more' }, { text: 'lucid', vocabId: 'en_lucid' },
          { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_structure', 'en_lucid', 'en_streamline', 'en_clarify'],
    grammar: [
      {
        id: 'en-g-u10-reduced-rel',
        titleVi: 'Rút gọn Mệnh đề Quan hệ (V-ing Chủ động vs V3 Bị động)',
        timelineType: 'present_perfect',
        timelineCaptionVi: 'Lược bỏ "which/that + be" để nén thông tin gọn gàng như văn phong báo chí quốc tế.',
        formulaBlocks: [
          { label: 'Active: Noun + V-ing', accent: true },
          { label: '(stars orbiting)' },
          { label: '·' },
          { label: 'Passive: Noun + V3', accent: true },
          { label: '(gas trapped)' },
        ],
        explanationVi:
          'Nếu danh từ tự thực hiện hành động → dùng V-ing ("particles streaming from the Sun"). Nếu danh từ chịu tác động → dùng V3/ed ("energy released as light").',
        contrastiveNoteVi:
          'Khi đọc thấy "The rock bent by tectonic stress snaps suddenly", động từ CHÍNH là "snaps", còn "bent by tectonic stress" chỉ là cụm bổ nghĩa rút gọn cho "The rock".',
        examples: [
          {
            sentenceEn: 'Particles streaming from the Sun collide with atoms in the upper atmosphere.',
            translationVi: 'Các hạt phóng ra từ Mặt Trời va chạm với các nguyên tử ở tầng khí quyển trên.',
            segments: [
              { text: 'Particles' }, { text: 'streaming' }, { text: 'from' }, { text: 'the' },
              { text: 'Sun' }, { text: 'collide' }, { text: 'with' }, { text: 'atoms' },
              { text: 'in' }, { text: 'the' }, { text: 'upper' },
              { text: 'atmosphere', vocabId: 'en_atmosphere' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u10-1',
        promptVi: 'Rút gọn chuẩn xác câu sau: "Magma that is trapped under pressure explodes violently."',
        options: [
          'Magma trapped under pressure explodes violently.',
          'Magma trapping under pressure explodes violently.',
          'Magma trap under pressure explodes violently.',
        ],
        correctIndex: 0,
        explanationVi: 'Magma bị giam giữ (nghĩa bị động) → rút gọn thành V3: "Magma trapped under pressure".',
      },
      {
        id: 'en-q-u10-2',
        promptVi: 'Trong câu "Stars orbiting an invisible black hole move at extreme speeds", động từ chính của câu là từ nào?',
        options: ['move', 'orbiting', 'invisible', 'extreme'],
        correctIndex: 0,
        explanationVi: '"orbiting an invisible black hole" là mệnh đề quan hệ rút gọn bổ nghĩa cho "Stars"; động từ chính là "move".',
      },
      {
        id: 'en-q-u10-3',
        promptVi: 'Chọn dạng rút gọn chủ động đúng: "Light rays ___ through hot asphalt air bend upward."',
        options: ['traveling', 'traveled', 'travel', 'are traveling'],
        correctIndex: 0,
        explanationVi: 'Tia sáng tự di chuyển (chủ động) → dùng V-ing rút gọn "traveling".',
      },
    ],
  },
  {
    id: 'en-b2-u11',
    order: 11,
    code: 'CEFR B2 · UNIT 11',
    levelCode: 'B2',
    titleVi: 'Tư duy Hệ thống & Từ nối Lập luận B2',
    titleEn: 'Systems Thinking & B2 Discourse Markers',
    subtitleVi:
      'Thay thế "but / so / also" đơn điệu bằng hệ thống từ nối B2 chính xác sắc thái: whereas (đối lập), consequently (hệ quả), nevertheless (nhượng bộ).',
    estimatedMinutes: 16,
    status: 'available',
    objectives: [
      'Phân biệt chính xác chức năng của whereas, consequently, nevertheless và arguably.',
      'Liên kết hai mệnh đề đối lập hoặc nguyên nhân–hệ quả mượt mà trong cả nói và đọc hiểu.',
      'Tránh lỗi nối 2 câu độc lập chỉ bằng dấu phẩy (comma splice) khi dùng trạng từ nối.',
    ],
    focusCalloutVi:
      'Từ nối (Discourse Markers) là "biển báo giao thông" cho người nghe: nghe thấy "whereas" là biết sắp có vế đối lập; nghe "consequently" là biết sắp có hệ quả logic.',
    dialogue: [
      {
        speaker: 'SARAH',
        speakerRole: 'Analyst',
        fullText: 'Fast P-waves arrive first with a light jolt, whereas slower S-waves follow seconds later and cause most damage.',
        translationVi:
          'Sóng P nhanh tới trước với cú giật nhẹ, trong khi sóng S chậm hơn tới sau vài giây và gây phần lớn thiệt hại.',
        segments: [
          { text: 'Fast' }, { text: 'P-waves' }, { text: 'arrive' }, { text: 'first' },
          { text: 'with' }, { text: 'a' }, { text: 'light' }, { text: 'jolt' },
          { text: ',', isPunctuation: true }, { text: 'whereas' }, { text: 'slower' },
          { text: 'S-waves' }, { text: 'follow' }, { text: 'seconds' }, { text: 'later' },
          { text: 'and' }, { text: 'cause' }, { text: 'most' }, { text: 'damage' },
          { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'MINH',
        speakerRole: 'Product Lead',
        fullText: 'Consequently, early-warning sensors focus on P-waves. Nevertheless, cities still need resilient buildings to mitigate risk.',
        translationVi:
          'Hệ quả là các cảm biến cảnh báo sớm tập trung vào sóng P. Dẫu vậy, các thành phố vẫn cần công trình kiên cố để giảm thiểu rủi ro.',
        segments: [
          { text: 'Consequently' }, { text: ',', isPunctuation: true }, { text: 'early-warning' },
          { text: 'sensors' }, { text: 'focus' }, { text: 'on' }, { text: 'P-waves' },
          { text: '.', isPunctuation: true },
          { text: 'Nevertheless', vocabId: 'en_nevertheless' },
          { text: ',', isPunctuation: true }, { text: 'cities' }, { text: 'still' },
          { text: 'need' }, { text: 'resilient' }, { text: 'buildings' }, { text: 'to' },
          { text: 'mitigate', vocabId: 'en_mitigate' }, { text: 'risk' }, { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_nevertheless', 'en_mitigate', 'en_arguably', 'en_in_contrast'],
    grammar: [
      {
        id: 'en-g-u11-discourse',
        titleVi: 'Ma trận Từ nối B2 (Whereas · Consequently · Nevertheless)',
        timelineType: 'conditional_branch',
        timelineCaptionVi: 'Chọn đúng biển báo mạch logic: Đối lập trực tiếp (whereas) · Hệ quả (consequently) · Nhượng bộ (nevertheless).',
        formulaBlocks: [
          { label: 'Contrast:', accent: true },
          { label: 'A, whereas B' },
          { label: '· Result:', accent: true },
          { label: 'A. Consequently, B' },
          { label: '· Concession:', accent: true },
          { label: 'A. Nevertheless, B' },
        ],
        explanationVi:
          '"Whereas" là liên từ nối 2 mệnh đề trong cùng 1 câu (so sánh A và B song song). "Consequently" và "Nevertheless" là trạng từ nối đứng đầu câu mới (sau dấu chấm hoặc chấm phẩy) và có dấu phẩy phía sau.',
        contrastiveNoteVi:
          'Đừng nhầm "whereas" (so sánh hai đối tượng khác nhau: oxygen glows green, whereas nitrogen glows violet) với "nevertheless" (trái kỳ vọng: black holes emit no light; nevertheless, we can detect them).',
        examples: [
          {
            sentenceEn: 'Oxygen glows vivid green in auroras, whereas nitrogen emits pink and violet.',
            translationVi: 'Oxy phát sáng xanh lá rực rỡ trong cực quang, trong khi nitơ tỏa ra sắc hồng và tím.',
            segments: [
              { text: 'Oxygen' }, { text: 'glows' }, { text: 'vivid' }, { text: 'green' },
              { text: 'in' }, { text: 'auroras' }, { text: ',', isPunctuation: true },
              { text: 'whereas' }, { text: 'nitrogen' }, { text: 'emits' },
              { text: 'pink' }, { text: 'and' }, { text: 'violet' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u11-1',
        promptVi: 'Chọn từ nối so sánh hai vế song song: "Low-silica magma flows smoothly, ___ high-silica magma traps gas."',
        options: ['whereas', 'consequently', 'therefore', 'for instance'],
        correctIndex: 0,
        explanationVi: 'So sánh đối lập song song giữa hai loại magma trong cùng một câu → dùng "whereas".',
      },
      {
        id: 'en-q-u11-2',
        promptVi: 'Chọn từ nối chỉ hệ quả: "Caffeine has a six-hour half-life. ___, a 4 p.m. coffee still affects midnight sleep."',
        options: ['Consequently', 'Whereas', 'Nevertheless', 'Despite'],
        correctIndex: 0,
        explanationVi: 'Vế sau là hệ quả trực tiếp của vế trước → "Consequently,". ',
      },
      {
        id: 'en-q-u11-3',
        promptVi: 'Chọn từ nối nhượng bộ trái kỳ vọng: "No light can escape a black hole; ___, astronomers still locate them."',
        options: ['nevertheless', 'therefore', 'similarly', 'moreover'],
        correctIndex: 0,
        explanationVi: 'Trái với kỳ vọng "không phát sáng → không tìm được" → dùng "nevertheless".',
      },
    ],
  },
  {
    id: 'en-b2-u12',
    order: 12,
    code: 'CEFR B2 · UNIT 12',
    levelCode: 'B2',
    titleVi: 'Tổng Hợp Tri Thức 90 Giây & Phản Biện Đa Chiều',
    titleEn: '90-Second Synthesis & Deep Follow-Up',
    subtitleVi:
      'Hoàn thiện Chặng B1→B2: Tóm tắt một bài luận khoa học dài 90 giây bằng Passive + Discourse Markers và chủ động đặt câu hỏi mở sâu sắc.',
    estimatedMinutes: 16,
    status: 'available',
    objectives: [
      'Tổng hợp kiến thức B2 trong 90 giây theo khung: Myth/Context → Mechanism (Passive/Reduced) → Trade-off/Impact.',
      'Dùng sắc bén cụm từ đánh giá đa chiều: trade-off, merit, caveat, credible.',
      'Sẵn sàng chinh phục Bài Thi Tổng Hợp #3 (Cổng Lên Trình B2).',
    ],
    focusCalloutVi:
      'Người đạt chuẩn B2 không chỉ trả lời câu hỏi — họ còn biết tóm lược cơ chế phức tạp bằng ngôn từ sáng rõ và đặt lại câu hỏi sâu để mở rộng cuộc trò chuyện.',
    dialogue: [
      {
        speaker: 'LINH',
        speakerRole: 'Moderator',
        fullText: 'What is the main trade-off between highlighting notes and active retrieval practice?',
        translationVi:
          'Sự đánh đổi chính giữa việc tô đậm ghi chú và luyện truy xuất chủ động là gì?',
        segments: [
          { text: 'What' }, { text: 'is' }, { text: 'the' }, { text: 'main' },
          { text: 'trade-off', vocabId: 'en_tradeoff' },
          { text: 'between' }, { text: 'highlighting' }, { text: 'notes' }, { text: 'and' },
          { text: 'active' }, { text: 'retrieval' }, { text: 'practice' }, { text: '?', isPunctuation: true },
        ],
      },
      {
        speaker: 'KHOA',
        speakerRole: 'Speaker',
        fullText:
          'Re-reading feels comfortable, whereas self-testing feels harder at first. Nevertheless, credible studies confirm that memories retrieved under effort last far longer.',
        translationVi:
          'Đọc lại mang cảm giác dễ chịu, trong khi tự kiểm tra ban đầu thấy khó hơn. Dẫu vậy, các nghiên cứu đáng tin cậy xác nhận rằng ký ức được truy xuất có gắng sức tồn tại lâu hơn rất nhiều.',
        segments: [
          { text: 'Re-reading' }, { text: 'feels' }, { text: 'comfortable' }, { text: ',', isPunctuation: true },
          { text: 'whereas' }, { text: 'self-testing' }, { text: 'feels' }, { text: 'harder' },
          { text: 'at' }, { text: 'first' }, { text: '.', isPunctuation: true },
          { text: 'Nevertheless', vocabId: 'en_nevertheless' }, { text: ',', isPunctuation: true },
          { text: 'credible', vocabId: 'en_credible' }, { text: 'studies' }, { text: 'confirm' },
          { text: 'that' }, { text: 'memories' }, { text: 'retrieved' }, { text: 'under' },
          { text: 'effort' }, { text: 'last' }, { text: 'far' }, { text: 'longer' }, { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_tradeoff', 'en_credible', 'en_merit', 'en_caveat', 'en_perspective'],
    grammar: [
      {
        id: 'en-g-u12-synthesis',
        titleVi: 'Khung Tổng Hợp B2 (90-Second Knowledge Synthesis)',
        timelineType: 'certainty_scale',
        timelineCaptionVi: 'Kết hợp đủ 3 mảnh ghép B2: Contrast (whereas) + Reduced Clause (V3/V-ing) + Concession (nevertheless).',
        formulaBlocks: [
          { label: '1. Frame & Contrast', accent: true },
          { label: '→' },
          { label: '2. Core Mechanism (Passive / Reduced)', accent: true },
          { label: '→' },
          { label: '3. Practical Takeaway' },
        ],
        explanationVi:
          'Dùng khung này khi tóm tắt một bài báo khoa học, một chương sách hoặc trình bày đề xuất công việc trong 60–90 giây.',
        contrastiveNoteVi:
          'Hãy chủ động kết thúc phần trình bày bằng 1 câu chốt ứng dụng ("Consequently, setting a cutoff time...") để người nghe nhớ ngay giá trị thực tế.',
        examples: [
          {
            sentenceEn: 'Memories retrieved through brief quizzes are encoded far more durably than notes simply highlighted.',
            translationVi: 'Ký ức được truy xuất qua bài kiểm tra ngắn được mã hóa bền vững hơn nhiều so với ghi chú chỉ tô màu.',
            segments: [
              { text: 'Memories' }, { text: 'retrieved' }, { text: 'through' }, { text: 'brief' },
              { text: 'quizzes' }, { text: 'are' }, { text: 'encoded', vocabId: 'en_encode' },
              { text: 'far' }, { text: 'more' }, { text: 'durably' }, { text: 'than' },
              { text: 'notes' }, { text: 'simply' }, { text: 'highlighted' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u12-1',
        promptVi: 'Tính từ nào có nghĩa "đáng tin cậy, có cơ sở khoa học vững chắc"?',
        options: ['credible', 'fragmented', 'reversible', 'chilly'],
        correctIndex: 0,
        explanationVi: '"Credible" (gốc Latin cred = tin tưởng) dùng cho bằng chứng, nghiên cứu hoặc nguồn tin đáng tin cậy.',
      },
      {
        id: 'en-q-u12-2',
        promptVi: 'Câu nào kết hợp chuẩn xác cả Mệnh đề rút gọn lẫn Câu bị động?',
        options: [
          'Memories retrieved through quizzes are encoded more durably.',
          'Memories retrieving through quizzes encoded more durably.',
          'Memories retrieve through quizzes are encode more durably.',
        ],
        correctIndex: 0,
        explanationVi: '"retrieved through quizzes" (rút gọn bị động) + "are encoded" (động từ chính bị động).',
      },
      {
        id: 'en-q-u12-3',
        promptVi: 'Danh từ "trade-off" diễn đạt điều gì trong tư duy phân tích B2?',
        options: [
          'Sự đánh đổi (được lợi ích này thì phải chấp nhận giảm yếu tố kia)',
          'Một giao dịch miễn phí hoàn toàn',
          'Lời hứa không bao giờ thay đổi',
        ],
        correctIndex: 0,
        explanationVi: 'Tư duy B2–C1 luôn phân tích "trade-offs" thay vì chỉ nói tốt/xấu một chiều.',
      },
    ],
  },
];
