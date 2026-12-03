import type { EnglishLectureDepth } from './lessonLectures';

export const ENGLISH_LECTURE_CLUSTER3: Record<string, EnglishLectureDepth> = {
  'en-b2-u9': {
    coreConceptVi:
      'Trong văn phong khoa học B2, câu Bị động (Process Passive: is/are + V3) giữ chủ đề chính nằm ở đầu câu ("Melatonin is delayed", "Memories are encoded") giúp mạch đọc khách quan và liền lạc.',
    scenarioBriefVi: {
      settingVi:
        'Bác sĩ Lan giải thích cho Khoa cách ánh sáng xanh từ màn hình nửa đêm và caffeine tồn dư làm trì hoãn melatonin và phá vỡ quá trình củng cố trí nhớ khi ngủ.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe xem melatonin bị trì hoãn tối đa mấy giờ, và từ vựng mới bị mã hóa kém đi khi nào.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Theo Bác sĩ Lan, khi ánh sáng xanh chiếu vào võng mạc lúc nửa đêm, quá trình tiết melatonin bị trì hoãn bao lâu?',
      options: [
        'Khoảng 15 phút trước khi ngủ.',
        'Lên đến hai giờ đồng hồ.',
        'Bị chặn hoàn toàn suốt cả tuần.',
        'Không bị ảnh hưởng nếu ngủ nhanh.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 1, Bác sĩ Lan nói: "When bright blue light hits your retina at midnight, melatonin release is delayed by up to two hours."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'melatonin comes late',
        naturalEn: 'melatonin release is delayed',
        contextVi: 'Mô tả quy trình sinh học bị trì hoãn khách quan bằng câu bị động',
        exampleEn: 'When screens stay bright at night, melatonin release is delayed.',
        exampleVi: 'Khi màn hình sáng rực ban đêm, quá trình tiết melatonin bị trì hoãn.',
      },
      {
        wrongLiteralEn: 'memory saving is broken',
        naturalEn: 'deep memory consolidation is disrupted',
        contextVi: 'Quá trình củng cố ký ức sâu trong giấc ngủ bị gián đoạn',
        exampleEn: 'Even short midnight awakenings mean deep memory consolidation is disrupted.',
        exampleVi: 'Ngay cả các lần tỉnh giấc ngắn nửa đêm cũng khiến việc củng cố trí nhớ sâu bị gián đoạn.',
      },
      {
        wrongLiteralEn: 'new words are saved less good',
        naturalEn: 'new vocabulary is encoded far less efficiently',
        contextVi: 'Từ vựng mới được mã hóa kém hiệu quả hơn nhiều',
        exampleEn: 'New vocabulary is encoded far less efficiently when you sleep under six hours.',
        exampleVi: 'Từ vựng mới được mã hóa kém hiệu quả hơn nhiều khi bạn ngủ dưới sáu tiếng.',
      },
      {
        wrongLiteralEn: 'leftover coffee in the blood',
        naturalEn: 'residual caffeine',
        contextVi: 'Lượng caffeine tồn dư vẫn còn trong cơ thể sau nhiều giờ',
        exampleEn: 'Residual caffeine from a 4 p.m. latte can still block sleep receptors at midnight.',
        exampleVi: 'Lượng caffeine tồn dư từ ly latte lúc 4 giờ chiều vẫn có thể chặn thụ thể ngủ lúc nửa đêm.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'melatonin release is delayed',
        linkedReading: 'me-lə-TO-nin ri-LEES‿iz di-LAID',
        ipa: '/ˌmeləˈtoʊnɪn rɪˈliːs ɪz dɪˈleɪd/',
        stressGuide: 'Nhấn TO trong mela-TO-nin, LEES trong re-LEASE và LAID trong de-LAYED.',
        tipVi: 'Nối mượt "release_is" thành /rɪˈliːsɪz/ và giữ rõ âm /d/ cuối "delayed" để phân biệt dạng V3 bị động.',
      },
      {
        phraseEn: 'memory consolidation',
        linkedReading: 'ME-mə-ri kən-so-li-DAI-shən',
        ipa: '/ˈmeməri kənˌsɒlɪˈdeɪʃn/',
        stressGuide: 'Mọi từ kết thúc bằng "-tion" luôn nhấn trọng âm chính vào âm tiết ngay trước nó: -DAI-shən.',
        tipVi: 'Quy tắc vàng B2: "-tion / -sion" (consolidation, compression, radiation) luôn nhấn âm áp chót.',
      },
      {
        phraseEn: 'residual caffeine',
        linkedReading: 'ri-ZI-ju-əl ka-FEEN',
        ipa: '/rɪˈzɪdʒuəl kæˈfiːn/',
        stressGuide: 'Nhấn âm 2 ZI trong re-SI-dual và âm 2 FEEN trong caf-FEINE.',
        tipVi: 'Chữ "s" trong "residual" đọc thành /z/ hữu thanh, không đọc /s/.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Bị Động Quy Trình (Process Passive) — Giữ Chủ Đề Khoa Học ở Đầu Câu',
        summaryVi:
          'Trong giải thích cơ thể học và công nghệ, ai làm không quan trọng bằng "cái gì bị tác động thế nào". Bị động giúp chủ đề chính đứng đầu câu và loại bỏ chữ "someone / people" thừa thãi.',
        keyPoints: [
          {
            labelVi: 'Công thức bất biến: S + am / is / are + V3/ed',
            detailVi: 'Người Việt hay quên động từ "to be" hoặc để động từ nguyên mẫu sau "is/are".',
            exampleEn: 'Melatonin release is delayed by up to two hours.',
            exampleVi: 'Quá trình tiết melatonin bị trì hoãn lên tới hai giờ.',
          },
          {
            labelVi: 'Đặt trạng từ mức độ giữa "is/are" và "V3"',
            detailVi: 'Dùng "still / easily / far less efficiently" để câu bị động sắc nét chuẩn B2.',
            exampleEn: 'Is deep memory consolidation still disrupted by late screens?',
            exampleVi: 'Quá trình củng cố trí nhớ sâu có vẫn bị gián đoạn bởi màn hình khuya không?',
          },
        ],
        signalContrast: {
          leftTitle: 'Lỗi thường gặp (thiếu be / sai V3)',
          leftItems: ['Melatonin delayed by light.', 'Receptors are block.', 'Vocabulary is encode poorly.'],
          rightTitle: 'Process Passive Chuẩn B2',
          rightItems: ['Melatonin is delayed by light.', 'Receptors are blocked.', 'Vocabulary is encoded far less efficiently.'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Khi nào giữ "by + tác nhân" và khi nào bỏ đi?',
        summaryVi:
          'Chỉ giữ "by + tác nhân" khi tác nhân mang thông tin khoa học quan trọng ("by residual caffeine"); bỏ đi khi tác nhân hiển nhiên.',
        keyPoints: [
          {
            labelVi: 'Giữ "by..." khi nêu nguyên nhân chính xác',
            detailVi: 'Giúp câu vừa giữ chủ đề ở đầu vừa chỉ rõ thủ phạm ở cuối câu (vị trí nhấn thông tin mới).',
            exampleEn: 'Sleep receptors are blocked by residual caffeine or midnight glare.',
            exampleVi: 'Các thụ thể giấc ngủ bị chặn bởi caffeine tồn dư hoặc ánh chói nửa đêm.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao ly cà phê lúc 4 giờ chiều vẫn còn một nửa trong máu lúc 10 giờ tối?',
        summaryVi:
          'Hiểu khái niệm "chu kỳ bán rã" (half-life) và thực hành đọc chuỗi câu Bị động khoa học tự nhiên.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Bạn đã ngừng thấy tỉnh táo, vậy tại sao chất lượng giấc ngủ sâu vẫn bị suy giảm?',
          titleEn: 'How does caffeine’s half-life quietly disrupt deep sleep?',
          passageEn:
            'Caffeine has a half-life of roughly five to six hours. That means if a cup of coffee is consumed at 4 p.m., half of the caffeine is still circulating in your bloodstream at 10 p.m. Even when you fall asleep, slow-wave sleep is reduced and newly studied memories are consolidated less completely.',
          passageVi:
            'Caffeine có chu kỳ bán rã khoảng 5 đến 6 giờ. Điều đó có nghĩa nếu một tách cà phê được uống lúc 4 giờ chiều, một nửa lượng caffeine vẫn đang lưu thông trong máu bạn lúc 10 giờ tối. Ngay cả khi bạn ngủ được, giấc ngủ sóng chậm vẫn bị giảm và ký ức mới học được củng cố kém trọn vẹn hơn.',
          takeawayVi:
            'Đếm ngay 3 câu Bị động mượt mà trong đoạn: "is consumed", "is reduced", "are consolidated"!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'Melatonin delayed by blue light.',
        rightEn: 'Melatonin is delayed by blue light.',
        whyVi: 'Người Việt hay bỏ quên động từ "to be" (is/are) trước phân từ V3.',
      },
      {
        wrongEn: 'Sound waves are compress as the car approaches.',
        rightEn: 'Sound waves are compressed as the car approaches.',
        whyVi: 'Sau "are" trong câu bị động luôn là quá khứ phân từ V3/ed ("compressed"), không phải nguyên mẫu.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Mô tả quy trình sinh học bị động',
        patternEn: 'When [trigger], [process] is/are [V3] by [factor].',
        exampleEn: 'When blue light hits your eyes at midnight, melatonin release is delayed.',
        exampleVi: 'Khi ánh sáng xanh chiếu vào mắt nửa đêm, quá trình tiết melatonin bị trì hoãn.',
      },
      {
        labelVi: 'Khung 2 · Ghi nhớ & củng cố thông tin',
        patternEn: '[Information] is encoded far more [adv] when [condition].',
        exampleEn: 'New vocabulary is encoded far more durably when you test yourself.',
        exampleVi: 'Từ vựng mới được mã hóa bền vững hơn nhiều khi bạn tự kiểm tra.',
      },
      {
        labelVi: 'Khung 3 · So sánh hai trạng thái bị động',
        patternEn: '[A] is absorbed, whereas [B] is reflected back.',
        exampleEn: 'Red and blue wavelengths are absorbed, whereas green light is reflected back.',
        exampleVi: 'Bước sóng đỏ và xanh lam bị hấp thụ, trong khi ánh sáng xanh lục được phản xạ lại.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Dùng ít nhất 2 câu Bị động giải thích trong 60 giây điều gì xảy ra với giấc ngủ khi uống cà phê lúc 4 giờ chiều.',
      durationSec: 60,
      targetPhrases: ['is delayed', 'are blocked', 'is reduced', 'residual caffeine', 'is encoded'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u9-lc1',
          audioTextEn: 'When bright blue light hits your retina at midnight, melatonin release is delayed by up to two hours.',
          promptBefore: 'When bright blue light hits your retina at midnight, melatonin release',
          promptAfter: 'by up to two hours.',
          answer: 'is delayed',
          options: ['delayed', 'is delay', 'is delayed', 'are delayed'],
          translationVi: 'Khi ánh sáng xanh chiếu vào võng mạc nửa đêm, quá trình tiết melatonin bị trì hoãn tới hai giờ.',
          explanationVi: 'Chủ ngữ số ít "melatonin release" ở bị động Hiện tại Đơn: is + V3 ("is delayed").',
        },
        {
          id: 'u9-lc2',
          audioTextEn: 'So even if I fall asleep quickly, is deep memory consolidation still disrupted by late screens?',
          promptBefore: 'So even if I fall asleep quickly, is deep memory consolidation',
          promptAfter: 'by late screens?',
          answer: 'still disrupted',
          options: ['still disrupting', 'still disrupted', 'still disrupt', 'disrupting still'],
          translationVi: 'Vậy ngay cả khi tôi ngủ nhanh, việc củng cố trí nhớ sâu có vẫn bị gián đoạn bởi màn hình khuya không?',
          explanationVi: 'Câu hỏi bị động: Is + S + still + V3 ("still disrupted").',
        },
        {
          id: 'u9-lc3',
          audioTextEn: 'New vocabulary is encoded far less efficiently when sleep receptors are blocked by residual caffeine or midnight glare.',
          promptBefore: 'New vocabulary',
          promptAfter: 'when sleep receptors are blocked by residual caffeine or midnight glare.',
          answer: 'is encoded far less efficiently',
          options: ['encoded far less efficiently', 'are encoded less efficiently', 'is encoding far less efficiently', 'is encoded far less efficiently'],
          translationVi: 'Từ vựng mới được mã hóa kém hiệu quả hơn nhiều khi các thụ thể ngủ bị chặn bởi caffeine tồn dư hoặc ánh sáng khuya.',
          explanationVi: '"Vocabulary" là danh từ không đếm được (số ít) → "is encoded".',
        },
      ],
      errorSpotting: [
        {
          id: 'u9-err1',
          instructionVi: 'Chạm vào cụm bị thiếu động từ "to be" trong câu Bị động:',
          segments: ['When screens stay bright,', 'melatonin release', 'delayed', 'by up to two hours.'],
          errorIndex: 2,
          correctionEn: 'is delayed',
          fixedSentenceEn: 'When screens stay bright, melatonin release is delayed by up to two hours.',
          explanationVi: 'Câu bị động bắt buộc phải có "is/are" trước V3 ("is delayed").',
        },
        {
          id: 'u9-err2',
          instructionVi: 'Chạm vào động từ bị để nguyên mẫu sau "are":',
          segments: ['Sleep receptors', 'are block', 'by residual caffeine', 'well into the night.'],
          errorIndex: 1,
          correctionEn: 'are blocked',
          fixedSentenceEn: 'Sleep receptors are blocked by residual caffeine well into the night.',
          explanationVi: 'Sau "are" trong câu bị động phải dùng quá khứ phân từ V3/ed ("blocked").',
        },
        {
          id: 'u9-err3',
          instructionVi: 'Chạm vào trợ động từ bị chia sai số nhiều với danh từ không đếm được:',
          segments: ['New vocabulary', 'are encoded', 'far more deeply', 'during slow-wave sleep.'],
          errorIndex: 1,
          correctionEn: 'is encoded',
          fixedSentenceEn: 'New vocabulary is encoded far more deeply during slow-wave sleep.',
          explanationVi: '"Vocabulary" là danh từ không đếm được nên chia động từ số ít ("is encoded").',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Chu kỳ bán rã): Nêu mốc 4 giờ chiều ("When coffee is consumed at 4 p.m., residual caffeine stays in the blood until late at night").',
          'Câu 2 (Tác động lên giấc ngủ): Dùng 2 câu bị động ("Sleep receptors are blocked, so melatonin is delayed and deep sleep is reduced").',
          'Câu 3 (Hậu quả học tập): Chốt liên hệ trí nhớ ("As a result, new vocabulary is encoded far less efficiently the next day").',
        ],
        modelAnswerEn:
          'When a strong cup of coffee is consumed at four in the afternoon, residual caffeine stays active in your body well past ten at night. Even if you fall asleep quickly, your sleep receptors are blocked and slow-wave sleep is reduced. Because deep rest is disrupted, new vocabulary is encoded far less efficiently overnight, leaving you groggy the next morning.',
        modelAnswerVi:
          'Khi một tách cà phê đậm được uống lúc 4 giờ chiều, lượng caffeine tồn dư vẫn hoạt động trong cơ thể bạn tới quá 10 giờ tối. Ngay cả khi bạn ngủ nhanh, các thụ thể ngủ vẫn bị chặn và giấc ngủ sóng chậm bị suy giảm. Vì giấc ngủ sâu bị gián đoạn, từ vựng mới được mã hóa kém hiệu quả hơn nhiều qua đêm, khiến bạn uể oải vào sáng hôm sau.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-circadian', titleVi: 'Lướt điện thoại nửa đêm đánh lừa đồng hồ sinh học thế nào?', code: 'SCI-25 · B1+' },
      { id: 'en-sci-caffeine-b2', titleVi: 'Chu kỳ bán rã của Caffeine', code: 'SCI-33 · B2' },
    ],
  },
  'en-b2-u10': {
    coreConceptVi:
      'Mệnh đề Quan hệ Rút gọn bỏ "which/that + be" để biến thành cụm V-ing (chủ động: "stars orbiting") hoặc V3 (bị động: "gas trapped"), giúp câu văn B2 súc tích và giữ rõ động từ chính.',
    scenarioBriefVi: {
      settingVi:
        'Anna và Minh cùng biên tập một câu giải thích thiên văn học về hố đen, rút gọn mệnh đề quan hệ dài dòng thành cụm danh từ gọn sắc chuẩn B2.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe cụm từ gốc đầy đủ ("gas that is pulled") được rút gọn thành gì, và động từ chính của câu là từ nào.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Trong câu "Gas pulled toward a black hole spirals into a glowing disk", Anna đã bỏ hai từ nào để câu gọn và sáng rõ hơn?',
      options: [
        'Bỏ "toward a" để rút gọn giới từ.',
        'Bỏ "spirals into" để rút gọn động từ chính.',
        'Bỏ "that is" trước phân từ "pulled".',
        'Bỏ "glowing" để tránh dùng tính từ V-ing.',
      ],
      correctIndex: 2,
      explanationVi:
        'Trong câu 2, Minh nói: "Instead of \'gas that is pulled\', dropping \'that is\' makes the structure far more lucid."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'gas that is pulled toward',
        naturalEn: 'gas pulled toward a black hole',
        contextVi: 'Rút gọn bị động (Noun + V3) gọn sắc thay cho "that is + V3"',
        exampleEn: 'Gas pulled toward a black hole heats up and emits bright X-rays.',
        exampleVi: 'Khí bị kéo về phía hố đen nóng lên và phát ra tia X sáng rực.',
      },
      {
        wrongLiteralEn: 'stars that are orbiting empty space',
        naturalEn: 'stars orbiting empty space',
        contextVi: 'Rút gọn chủ động (Noun + V-ing) thay cho "that are + V-ing"',
        exampleEn: 'Astronomers spot invisible black holes by tracking stars orbiting empty space.',
        exampleVi: 'Các nhà thiên văn phát hiện hố đen vô hình bằng cách theo dõi các ngôi sao quay quanh khoảng không.',
      },
      {
        wrongLiteralEn: 'turns around into a bright circle',
        naturalEn: 'spirals into a glowing disk',
        contextVi: 'Xoáy tròn tạo thành đĩa phát sáng (động từ hình ảnh cực giàu sức gợi)',
        exampleEn: 'Superheated dust spirals into a glowing disk around the event horizon.',
        exampleVi: 'Bụi siêu nóng xoáy tròn tạo thành một chiếc đĩa phát sáng quanh chân trời sự kiện.',
      },
      {
        wrongLiteralEn: 'much clearer sentence form',
        naturalEn: 'a far more lucid structure',
        contextVi: 'Cấu trúc câu văn sáng rõ, tinh gọn chuẩn học thuật',
        exampleEn: 'Dropping filler words gives your writing a far more lucid structure.',
        exampleVi: 'Lược bỏ từ đệm mang lại cho bài viết của bạn cấu trúc sáng rõ hơn nhiều.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'spirals into a glowing disk',
        linkedReading: 'SPY-rəlz‿in-tu ə GLO-wiŋ disk',
        ipa: '/ˈspaɪrəlz ˈɪntu ə ˈɡloʊɪŋ dɪsk/',
        stressGuide: 'Nhấn âm 1 SPY-rəlz và GLO-wiŋ; nối âm /z/ của "spirals" sang "into".',
        tipVi: 'Phát âm rõ cụm cuối /sk/ ở "disk" (không nuốt /k/ thành "dis").',
      },
      {
        phraseEn: 'pulled toward a black hole',
        linkedReading: 'pulld tə-WORD‿ə blæk hole',
        ipa: '/pʊld təˈwɔːrd ə blæk hoʊl/',
        stressGuide: '"Toward" giọng Mỹ đọc gọn 1–2 âm /tɔːrd/ hoặc /təˈwɔːrd/, nhấn mạnh BLACK trong "BLACK hole".',
        tipVi: 'Cụm danh từ ghép "BLACK hole" nhấn vào từ đầu tiên (BLACK), không nhấn đều hai từ.',
      },
      {
        phraseEn: 'far more lucid',
        linkedReading: 'far more LOO-sid',
        ipa: '/fɑːr mɔːr ˈluːsɪd/',
        stressGuide: 'Nhấn âm 1 LOO- (/luː/); âm cuối là /d/ nhẹ.',
        tipVi: 'Dừng nhẹ 0.2s sau cụm rút gọn trước khi đọc động từ chính ("Gas pulled toward a black hole | spirals...") để người nghe không bị rối.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Rút Gọn Mệnh Đề Quan Hệ: Chủ động (V-ing) vs Bị động (V3)',
        summaryVi:
          'Chỉ cần bỏ "which/that + is/are/was/were", bạn lập tức nén một câu dài nặng nề thành cụm danh từ gọn sắc chuẩn báo chí và học thuật B2.',
        keyPoints: [
          {
            labelVi: 'Nghĩa Chủ động → Danh từ + V-ing',
            detailVi: 'Khi danh từ TỰ thực hiện hành động ("stars that orbit" → "stars orbiting").',
            exampleEn: 'Particles streaming from the Sun paint glowing curtains in polar skies.',
            exampleVi: 'Các hạt phóng ra từ Mặt Trời vẽ nên những dải màn phát sáng trên bầu trời vùng cực.',
          },
          {
            labelVi: 'Nghĩa Bị động → Danh từ + V3/ed',
            detailVi: 'Khi danh từ BỊ tác động ("gas that is pulled" → "gas pulled").',
            exampleEn: 'Gas pulled toward a black hole spirals into a glowing disk.',
            exampleVi: 'Khí bị kéo về phía hố đen xoáy tròn thành một chiếc đĩa phát sáng.',
          },
        ],
        signalContrast: {
          leftTitle: 'Câu đầy đủ (hơi dài dòng)',
          leftItems: ['gas that is pulled toward...', 'stars that are orbiting...', 'heat which is trapped by...'],
          rightTitle: 'Rút gọn B2 (gọn & sắc)',
          rightItems: ['gas pulled toward...', 'stars orbiting...', 'heat trapped by...'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Cảnh giác "Cái Bẫy 2 Động Từ" & Giữ Động Từ Chính Sáng Rõ',
        summaryVi:
          'Khi đã rút gọn sang V-ing/V3, tuyệt đối KHÔNG giữ lại "that/which", và luôn đảm bảo câu vẫn còn 1 động từ chính được chia thì đầy đủ.',
        keyPoints: [
          {
            labelVi: 'Xác định ranh giới Chủ ngữ mở rộng → Động từ chính',
            detailVi: '[Gas pulled toward a black hole] = Chủ ngữ; [spirals] = Động từ chính.',
            exampleEn: 'Magma trapped underground builds enormous pressure before erupting.',
            exampleVi: 'Dung nham bị giam dưới lòng đất tích tụ áp suất khổng lồ trước khi phun trào.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Ánh sáng không thoát khỏi hố đen — vậy làm sao các nhà khoa học "nhìn thấy" nó?',
        summaryVi:
          'Đọc một đoạn thiên văn học ngắn nơi mọi mệnh đề rút gọn đều tỏa sáng.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Nếu hố đen đen tuyệt đối, bức ảnh hố đen nổi tiếng chụp cái gì?',
          titleEn: 'How do astronomers observe a black hole if no light escapes it?',
          passageEn:
            'Although no light escapes a black hole itself, matter pulled toward its edge accelerates to blistering speeds and spirals into a glowing disk. Scientists also track nearby stars orbiting seemingly empty space. By measuring the light emitted by that superheated ring, telescopes reveal the dark shadow at its center.',
          passageVi:
            'Dù không có ánh sáng nào thoát khỏi chính hố đen, vật chất bị kéo về rìa của nó tăng tốc cực đại và xoáy thành một chiếc đĩa phát sáng. Các nhà khoa học cũng theo dõi những ngôi sao lân cận đang quay quanh khoảng không tưởng chừng trống rỗng. Bằng cách đo ánh sáng phát ra từ vòng siêu nóng đó, kính thiên văn làm lộ ra bóng tối ở tâm.',
          takeawayVi:
            'Tìm đủ 3 cụm rút gọn trong đoạn: "matter pulled toward", "stars orbiting", và "light emitted by"!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'Magma trapping underground explodes violently.',
        rightEn: 'Magma trapped underground explodes violently.',
        whyVi: 'Magma bị giam giữ (nghĩa bị động) → phải dùng V3 ("trapped"), không dùng V-ing.',
      },
      {
        wrongEn: 'Stars that orbiting a black hole move fast.',
        rightEn: 'Stars orbiting a black hole move fast.',
        whyVi: 'Khi đã rút gọn sang V-ing thì bỏ luôn "that/which", không giữ lại.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Rút gọn chủ động (Noun + V-ing)',
        patternEn: '[Noun] [V-ing + phrase] [main verb]...',
        exampleEn: 'Particles streaming from the Sun collide with upper-atmosphere atoms.',
        exampleVi: 'Các hạt phóng ra từ Mặt Trời va chạm với nguyên tử tầng khí quyển trên.',
      },
      {
        labelVi: 'Khung 2 · Rút gọn bị động (Noun + V3)',
        patternEn: '[Noun] [V3 + phrase] [main verb]...',
        exampleEn: 'Heat trapped by greenhouse gases warms Earth’s surface.',
        exampleVi: 'Nhiệt bị giữ lại bởi khí nhà kính làm ấm bề mặt Trái Đất.',
      },
      {
        labelVi: 'Khung 3 · Câu định nghĩa súc tích',
        patternEn: '[Term], [V3/V-ing phrase], [explains/creates] [result].',
        exampleEn: 'The Doppler effect, heard in passing sirens, helps astronomers measure galaxies.',
        exampleVi: 'Hiệu ứng Doppler, nghe thấy ở tiếng còi xe vụt qua, giúp đo khoảng cách thiên hà.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Nói 60 giây mô tả một hiện tượng thiên nhiên (hố đen, cực quang, hoặc núi lửa) dùng ít nhất 2 cụm rút gọn.',
      durationSec: 60,
      targetPhrases: ['pulled toward', 'orbiting', 'trapped', 'streaming', 'lucid'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u10-lc1',
          audioTextEn: 'Gas pulled toward a black hole spirals into a glowing disk.',
          promptBefore: 'Gas',
          promptAfter: 'a black hole spirals into a glowing disk.',
          answer: 'pulled toward',
          options: ['pulling toward', 'pulled toward', 'that pulled toward', 'is pulled toward'],
          translationVi: 'Khí bị kéo về phía hố đen xoáy tròn thành một chiếc đĩa phát sáng.',
          explanationVi: 'Khí bị kéo (bị động) nên rút gọn thành V3 ("pulled toward"), động từ chính của câu là "spirals".',
        },
        {
          id: 'u10-lc2',
          audioTextEn: 'Instead of gas that is pulled, dropping that is makes the structure far more lucid.',
          promptBefore: 'Instead of "gas that is pulled", dropping "that is" makes the structure',
          promptAfter: '.',
          answer: 'far more lucid',
          options: ['very lucid', 'more far lucid', 'far more lucid', 'most lucidly'],
          translationVi: 'Thay vì "gas that is pulled", bỏ "that is" làm cấu trúc sáng rõ hơn nhiều.',
          explanationVi: 'Cụm so sánh nhấn mạnh B2: "far more + tính từ" ("far more lucid").',
        },
        {
          id: 'u10-lc3',
          audioTextEn: 'Scientists track stars orbiting seemingly empty space to locate hidden black holes.',
          promptBefore: 'Scientists track stars',
          promptAfter: 'seemingly empty space to locate hidden black holes.',
          answer: 'orbiting',
          options: ['orbited', 'that orbiting', 'are orbiting', 'orbiting'],
          translationVi: 'Các nhà khoa học theo dõi những ngôi sao đang quay quanh khoảng không trống để định vị hố đen ẩn.',
          explanationVi: 'Ngôi sao tự quay (chủ động) → rút gọn thành V-ing ("orbiting") và bỏ "that/are".',
        },
      ],
      errorSpotting: [
        {
          id: 'u10-err1',
          instructionVi: 'Chạm vào cụm dùng sai V-ing cho nghĩa bị động ("bị giam giữ"):',
          segments: ['Gases', 'trapping underground', 'build pressure', 'before a volcanic eruption.'],
          errorIndex: 1,
          correctionEn: 'trapped underground',
          fixedSentenceEn: 'Gases trapped underground build pressure before a volcanic eruption.',
          explanationVi: 'Khí BỊ giam giữ dưới lòng đất (bị động) → phải dùng V3 ("trapped underground").',
        },
        {
          id: 'u10-err2',
          instructionVi: 'Chạm vào cụm bị thừa "that" sau khi đã rút gọn sang V-ing:',
          segments: ['Stars', 'that orbiting', 'a hidden black hole', 'move at remarkable speeds.'],
          errorIndex: 1,
          correctionEn: 'orbiting',
          fixedSentenceEn: 'Stars orbiting a hidden black hole move at remarkable speeds.',
          explanationVi: 'Khi rút gọn mệnh đề quan hệ sang V-ing phải bỏ luôn "that/which".',
        },
        {
          id: 'u10-err3',
          instructionVi: 'Chạm vào động từ chính bị quên chia số ít với chủ ngữ "Heat":',
          segments: ['Heat trapped by greenhouse gases', 'warm', 'Earth’s surface', 'gradually.'],
          errorIndex: 1,
          correctionEn: 'warms',
          fixedSentenceEn: 'Heat trapped by greenhouse gases warms Earth’s surface gradually.',
          explanationVi: 'Chủ ngữ thật là "Heat" (số ít), không phải "gases" — nên động từ chính phải là "warms".',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Rút gọn bị động): Mở bằng "Gas pulled toward a black hole spirals into a glowing disk that shines brightly in X-rays."',
          'Câu 2 (Rút gọn chủ động): Thêm bằng chứng thứ hai ("Astronomers also study stars orbiting empty space at extreme speeds").',
          'Câu 3 (Kết nối cực quang hoặc kết luận): Chốt ngắn gọn ("In the same lucid way, particles streaming from the Sun explain how auroras glow in polar skies").',
        ],
        modelAnswerEn:
          'Although no light escapes a black hole directly, scientists can still map it with precision. Gas pulled toward its edge heats up and spirals into a glowing disk that telescopes can detect. Astronomers also track nearby stars orbiting seemingly empty space at extreme speeds. In a similar way, particles streaming from the Sun collide with upper-atmosphere gases to paint bright auroras.',
        modelAnswerVi:
          'Dù không có ánh sáng nào thoát trực tiếp khỏi hố đen, các nhà khoa học vẫn có thể lập bản đồ nó một cách chính xác. Khí bị kéo về rìa của nó nóng lên và xoáy thành một chiếc đĩa phát sáng mà kính thiên văn phát hiện được. Các nhà thiên văn cũng theo dõi những ngôi sao lân cận quay quanh khoảng không tưởng như trống rỗng với tốc độ cực lớn. Tương tự vậy, các hạt phóng ra từ Mặt Trời va chạm với khí tầng cao để vẽ nên cực quang rực rỡ.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-blackhole', titleVi: 'Làm sao quan sát hố đen khi ánh sáng không thoát ra nổi?', code: 'SCI-30 · B2' },
      { id: 'en-sci-aurora', titleVi: 'Điều gì vẽ nên cực quang vùng cực?', code: 'SCI-29 · B2' },
    ],
  },
  'en-b2-u11': {
    coreConceptVi:
      'Ba từ nối B2 cốt lõi giúp tách bạch 3 mối quan hệ tư duy: "whereas" (đối lập song song trong 1 câu), "consequently" (hệ quả tất yếu ở câu mới), và "nevertheless" (nhượng bộ trái kỳ vọng).',
    scenarioBriefVi: {
      settingVi:
        'Sarah và Minh phân tích cơ chế hoạt động của hệ thống cảnh báo động đất sớm dựa trên sự chênh lệch tốc độ giữa sóng P và sóng S.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: phân biệt sóng P và sóng S khác nhau thế nào, cảm biến tập trung vào loại sóng nào, và thành phố vẫn cần điều gì.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Vì sao các cảm biến cảnh báo động đất sớm lại tập trung phát hiện sóng P (P-waves)?',
      options: [
        'Vì sóng P là loại sóng gây ra thiệt hại nặng nề nhất.',
        'Vì sóng P đi chậm hơn sóng S vài phút.',
        'Vì sóng P đến trước với cú rung nhẹ, còn sóng S gây phá hủy đến sau vài giây.',
        'Vì sóng P chỉ xuất hiện ở các tòa nhà chống động đất.',
      ],
      correctIndex: 2,
      explanationVi:
        'Trong câu 1–2, Sarah và Minh nói: "Fast P-waves arrive first with a light jolt, whereas slower S-waves follow seconds later and cause most damage. Consequently, early-warning sensors focus on P-waves."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'strong buildings that don’t break',
        naturalEn: 'resilient buildings',
        contextVi: 'Công trình có sức chống chịu và phục hồi tốt trước thiên tai',
        exampleEn: 'Coastal cities invest heavily in resilient buildings and smart drainage.',
        exampleVi: 'Các thành phố ven biển đầu tư mạnh vào công trình chống chịu tốt và hệ thống thoát nước thông minh.',
      },
      {
        wrongLiteralEn: 'machines that tell danger early',
        naturalEn: 'early-warning sensors',
        contextVi: 'Cảm biến cảnh báo sớm (cụm tính từ ghép chuẩn kỹ thuật)',
        exampleEn: 'Early-warning sensors give commuters crucial seconds to stop trains safely.',
        exampleVi: 'Cảm biến cảnh báo sớm mang lại cho hành khách vài giây quý giá để dừng tàu an toàn.',
      },
      {
        wrongLiteralEn: 'a small shake at the start',
        naturalEn: 'a light jolt',
        contextVi: 'Một cú giật/rung nhẹ ban đầu trước đợt rung lắc chính',
        exampleEn: 'Residents felt a light jolt five seconds before the main tremor arrived.',
        exampleVi: 'Người dân cảm thấy một cú rung nhẹ năm giây trước khi cơn chấn động chính ập tới.',
      },
      {
        wrongLiteralEn: 'so because of that',
        naturalEn: 'Consequently, ...',
        contextVi: 'Chốt hệ quả logic chặt chẽ thay cho "so" đơn điệu ở cấp B2',
        exampleEn: 'P-waves travel faster than S-waves. Consequently, alerts can arrive before shaking peaks.',
        exampleVi: 'Sóng P truyền nhanh hơn sóng S. Hệ quả là cảnh báo có thể tới trước khi rung lắc đạt đỉnh.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'whereas slower S-waves',
        linkedReading: 'wer-AZ SLO-wər ES-wavz',
        ipa: '/werˈæz ˈsloʊər ˈes weɪvz/',
        stressGuide: 'Nhấn âm 2 AZ của "where-AS"; âm cuối /z/ nối mượt sang "slower".',
        tipVi: 'Không đọc "whereas" như hai từ rời "where + as" ngang phè; hãy nhấn nhẹ vào "-AS".',
      },
      {
        phraseEn: 'Consequently',
        linkedReading: 'KON-si-kwənt-li',
        ipa: '/ˈkɒnsɪkwəntli/',
        stressGuide: 'Nhấn mạnh âm 1 KON; giữ rõ cụm /kw/ ở giữa.',
        tipVi: 'Nghỉ nửa nhịp sau "Consequently," để người nghe chuẩn bị đón nhận kết luận logic.',
      },
      {
        phraseEn: 'resilient buildings',
        linkedReading: 'ri-ZIL-yənt BIL-diŋz',
        ipa: '/rɪˈzɪljənt ˈbɪldɪŋz/',
        stressGuide: 'Nhấn âm 2 ZIL; chữ "s" đọc thành /z/ hữu thanh (/rɪˈzɪl/).',
        tipVi: 'Một tính từ đắt giá bậc C1/B2 dùng được cho cả kiến trúc, hệ thống lẫn con người.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Bản Đồ 3 Từ Nối Tư Duy Hệ Thống (whereas · Consequently · Nevertheless)',
        summaryVi:
          'Thay vì dùng mãi "but" và "so" như cấp A2, bộ ba từ nối B2 này giúp người nghe nắm ngay quan hệ logic giữa hai ý mà không cần đoán.',
        keyPoints: [
          {
            labelVi: '1. whereas = Đối lập song song (trong cùng 1 câu)',
            detailVi: 'Đặt dấu phẩy trước "whereas" để so sánh A và B trên cùng một tiêu chí.',
            exampleEn: 'Fast P-waves arrive first, whereas slower S-waves cause most damage.',
            exampleVi: 'Sóng P nhanh đến trước, trong khi sóng S chậm hơn gây ra phần lớn thiệt hại.',
          },
          {
            labelVi: '2. Consequently = Hệ quả tất yếu (mở câu mới hoặc sau ;)',
            detailVi: 'Biến nguyên nhân ở câu trước thành giải pháp/kết quả rõ ràng.',
            exampleEn: 'Consequently, early-warning sensors focus on P-waves.',
            exampleVi: 'Hệ quả là các cảm biến cảnh báo sớm tập trung vào sóng P.',
          },
          {
            labelVi: '3. Nevertheless = Nhượng bộ trái kỳ vọng (mở câu mới hoặc sau ;)',
            detailVi: 'Thừa nhận tiến bộ/thuận lợi nhưng nhắc ngay một điều kiện không thể bỏ qua.',
            exampleEn: 'Nevertheless, cities still need resilient buildings to mitigate risk.',
            exampleVi: 'Dẫu vậy, các thành phố vẫn cần công trình bền vững để giảm thiểu rủi ro.',
          },
        ],
        signalContrast: {
          leftTitle: 'Liên từ nối trong 1 câu (, + word)',
          leftItems: [', whereas (đối lập song song)', ', while (đối chiếu)', 'Không tách đứng lẻ 1 câu'],
          rightTitle: 'Trạng từ liên kết (. / ; + Word,)',
          rightItems: ['Consequently, (hệ quả)', 'Nevertheless, (nhượng bộ)', 'Luôn có dấu chấm/chấm phẩy trước'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Gắn 3 Từ Nối Thành Một Đoạn Phân Tích Hoàn Chỉnh',
        summaryVi:
          'Công thức 2–3 câu: [So sánh A whereas B] → [Consequently, kết quả] → [Nevertheless, giới hạn/lưu ý]. Đây là cấu trúc vàng của bài viết và nói IELTS/B2.',
        keyPoints: [
          {
            labelVi: 'Chuỗi mạch lạc 3 nhịp',
            detailVi: 'Đối chiếu → Rút hệ quả → Bổ sung góc nhìn thực tế. Người nghe thấy ngay tư duy hệ thống sắc bén.',
            exampleEn: 'Fireflies emit cold light, whereas old bulbs waste heat. Consequently, bioluminescence is remarkably efficient.',
            exampleVi: 'Đom đóm phát sáng lạnh, trong khi bóng sợi đốt lãng phí nhiệt. Hệ quả là phát quang sinh học cực kỳ hiệu suất.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao đom đóm phát sáng mà không bị bỏng (Ánh sáng lạnh)?',
        summaryVi:
          'Áp dụng ngay bộ ba "whereas / Consequently / Nevertheless" vào một điều kỳ diệu của sinh học tự nhiên.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Bóng đèn sợi đốt nóng bỏng tay, vậy làm sao cơ thể bé nhỏ của đom đóm phát sáng rực rỡ mà vẫn mát lạnh?',
          titleEn: 'How do fireflies glow brightly without burning themselves?',
          passageEn:
            'Traditional incandescent bulbs release around ninety percent of their energy as heat, whereas fireflies convert nearly all chemical energy directly into light. Consequently, their glow is known as cold light. Nevertheless, producing that signal still costs insects energy, so they flash in brief, coded rhythms to attract mates.',
          passageVi:
            'Bóng đèn sợi đốt truyền thống giải phóng khoảng 90% năng lượng thành nhiệt, trong khi đom đóm chuyển gần như toàn bộ năng lượng hóa học trực tiếp thành ánh sáng. Hệ quả là ánh sáng của chúng được gọi là ánh sáng lạnh. Dẫu vậy, việc tạo tín hiệu đó vẫn tốn năng lượng nên chúng nhấp nháy theo nhịp mã hóa ngắn để thu hút bạn tình.',
          takeawayVi:
            'Chú ý 3 bước chuyển ý mẫu mực trong đoạn: ", whereas" → "Consequently," → "Nevertheless,"!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'P-waves arrive fast, consequently, sensors detect them.',
        rightEn: 'P-waves arrive fast; consequently, sensors detect them.',
        whyVi: '"Consequently" và "Nevertheless" là trạng từ nối — phải đứng sau dấu chấm hoặc chấm phẩy.',
      },
      {
        wrongEn: 'Whereas P-waves are fast. S-waves are slow.',
        rightEn: 'P-waves are fast, whereas S-waves are slow.',
        whyVi: '"Whereas" là liên từ nối 2 mệnh đề trong cùng 1 câu, không tách đứng lẻ 1 câu.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · So sánh song song (whereas)',
        patternEn: '[Subject A] [does X], whereas [Subject B] [does Y].',
        exampleEn: 'Oxygen glows green in auroras, whereas nitrogen emits pink and violet.',
        exampleVi: 'Oxy phát sáng xanh lá trong cực quang, trong khi nitơ tỏa sắc hồng và tím.',
      },
      {
        labelVi: 'Khung 2 · Chốt hệ quả logic (Consequently)',
        patternEn: '[Cause]. Consequently, [clear outcome].',
        exampleEn: 'Hot asphalt bends sky light upward. Consequently, drivers see a shimmering mirage.',
        exampleVi: 'Nhựa đường nóng bẻ cong ánh sáng trời lên. Hệ quả là tài xế thấy ảo ảnh nước.',
      },
      {
        labelVi: 'Khung 3 · Nhượng bộ trái kỳ vọng (Nevertheless)',
        patternEn: '[Obstacle]. Nevertheless, [action/fact].',
        exampleEn: 'No light escapes a black hole. Nevertheless, X-rays from its disk reveal it.',
        exampleVi: 'Ánh sáng không thoát khỏi hố đen. Dẫu vậy, tia X từ đĩa bồi tụ vẫn làm lộ diện nó.',
      },
    ],
    speakingChallenge: {
      promptVi: 'So sánh 60 giây giữa hai mặt của một vấn đề (VD: đèn sợi đốt vs đom đóm, hoặc sóng P vs sóng S) dùng đủ whereas và consequently.',
      durationSec: 60,
      targetPhrases: ['whereas', 'Consequently', 'Nevertheless', 'resilient', 'mitigate'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u11-lc1',
          audioTextEn: 'Fast P-waves arrive first with a light jolt, whereas slower S-waves follow seconds later and cause most damage.',
          promptBefore: 'Fast P-waves arrive first with a light jolt,',
          promptAfter: 'slower S-waves follow seconds later and cause most damage.',
          answer: 'whereas',
          options: ['consequently', 'whereas', 'nevertheless', 'therefore'],
          translationVi: 'Sóng P nhanh đến trước với cú rung nhẹ, trong khi sóng S chậm hơn đến sau vài giây và gây phần lớn thiệt hại.',
          explanationVi: 'Nối 2 vế đối lập song song trong cùng một câu sau dấu phẩy → dùng "whereas".',
        },
        {
          id: 'u11-lc2',
          audioTextEn: 'Consequently, early-warning sensors focus on P-waves.',
          promptBefore: '',
          promptAfter: ', early-warning sensors focus on P-waves.',
          answer: 'Consequently',
          options: ['Whereas', 'Although', 'Consequently', 'Despite'],
          translationVi: 'Hệ quả là các cảm biến cảnh báo sớm tập trung vào sóng P.',
          explanationVi: 'Chỉ hệ quả logic đứng đầu câu mới và có dấu phẩy phía sau → "Consequently,".',
        },
        {
          id: 'u11-lc3',
          audioTextEn: 'Nevertheless, cities still need resilient buildings to mitigate risk.',
          promptBefore: 'Nevertheless, cities still need',
          promptAfter: 'to mitigate risk.',
          answer: 'resilient buildings',
          options: ['harder buildings', 'resisting houses', 'saving buildings', 'resilient buildings'],
          translationVi: 'Dẫu vậy, các thành phố vẫn cần những công trình bền vững chống chịu tốt để giảm thiểu rủi ro.',
          explanationVi: 'Collocation chuẩn B2/C1: "resilient buildings" (công trình có khả năng chống chịu và phục hồi).',
        },
      ],
      errorSpotting: [
        {
          id: 'u11-err1',
          instructionVi: 'Chạm vào dấu câu sai (comma splice) trước từ nối "consequently":',
          segments: ['P-waves travel faster than S-waves', ', consequently,', 'sensors can send alerts', 'seconds earlier.'],
          errorIndex: 1,
          correctionEn: '; consequently,',
          fixedSentenceEn: 'P-waves travel faster than S-waves; consequently, sensors can send alerts seconds earlier.',
          explanationVi: '"Consequently" không phải liên từ như "so" — phải đặt dấu chấm (.) hoặc chấm phẩy (;) phía trước.',
        },
        {
          id: 'u11-err2',
          instructionVi: 'Chạm vào phần tách câu sai khi dùng liên từ "whereas":',
          segments: ['Fireflies emit cold light.', 'Whereas', 'old bulbs waste', 'most energy as heat.'],
          errorIndex: 1,
          correctionEn: ', whereas',
          fixedSentenceEn: 'Fireflies emit cold light, whereas old bulbs waste most energy as heat.',
          explanationVi: '"Whereas" phải nối hai mệnh đề trong cùng một câu, không đứng tách thành câu đơn riêng lẻ.',
        },
        {
          id: 'u11-err3',
          instructionVi: 'Chạm vào cụm dùng sai từ nối logic (cần nhượng bộ trái kỳ vọng):',
          segments: ['Alerts buy crucial seconds.', 'Consequently,', 'cities still need resilient buildings', 'to survive strong quakes.'],
          errorIndex: 1,
          correctionEn: 'Nevertheless,',
          fixedSentenceEn: 'Alerts buy crucial seconds. Nevertheless, cities still need resilient buildings to survive strong quakes.',
          explanationVi: 'Vế sau mang nghĩa nhượng bộ ("Dẫu vậy, thành phố vẫn cần...") → dùng "Nevertheless,", không dùng "Consequently,".',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Đối lập song song): "Fast P-waves arrive first with a light jolt, whereas slower S-waves arrive seconds later and cause most damage."',
          'Câu 2 (Hệ quả): "Consequently, early-warning sensors monitor P-waves to alert commuters and shut down elevators automatically."',
          'Câu 3 (Nhượng bộ thực tế): "Nevertheless, warning systems alone are not enough; cities still need resilient buildings to mitigate long-term risk."',
        ],
        modelAnswerEn:
          'In an earthquake, fast P-waves arrive first with a light jolt, whereas slower S-waves follow seconds later and cause most of the structural damage. Consequently, early-warning sensors focus on detecting P-waves so trains can brake and people can take cover in time. Nevertheless, alerts only buy precious seconds; cities still need resilient buildings to truly mitigate the risk.',
        modelAnswerVi:
          'Trong một trận động đất, sóng P nhanh đến trước với cú rung nhẹ, trong khi sóng S chậm hơn đến sau vài giây và gây phần lớn thiệt hại kết cấu. Hệ quả là các cảm biến cảnh báo sớm tập trung phát hiện sóng P để tàu hỏa phanh kịp và người dân kịp trú ẩn. Dẫu vậy, cảnh báo chỉ mua thêm vài giây quý giá; các thành phố vẫn cần những công trình bền vững để thực sự giảm thiểu rủi ro.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-earthquake', titleVi: 'Vì sao lớp đá rắn bỗng đứt gãy gây động đất?', code: 'SCI-27 · B2' },
      { id: 'en-sci-biolum', titleVi: 'Đom đóm tạo ra ánh sáng lạnh bằng cách nào?', code: 'SCI-32 · B2' },
    ],
  },
  'en-b2-u12': {
    coreConceptVi:
      'Đỉnh cao B2 là tổng hợp tri thức trong 90 giây: mở đầu bằng sự đánh đổi hoặc đối chiếu (trade-off / whereas), giải thích cơ chế bằng Bị động/Rút gọn, và chốt kết luận đáng tin cậy (credible / consequently).',
    scenarioBriefVi: {
      settingVi:
        'Bài tổng kết Chặng B1→B2 giữa Linh và Khoa: đặt lên bàn cân hai phương pháp học phổ biến nhất — gạch highlight/đọc lại thụ động vs tự kiểm tra chủ động (Active Retrieval).',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe xem Khoa đối chiếu cảm giác tức thời của 2 cách học thế nào, và các nghiên cứu đáng tin cậy xác nhận điều gì.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Theo Khoa, sự đánh đổi chính giữa đọc lại (re-reading) và tự kiểm tra (self-testing) là gì?',
      options: [
        'Đọc lại tốn nhiều thời gian hơn nhưng giúp nhớ lâu hơn.',
        'Đọc lại cho cảm giác dễ chịu trước mắt, còn tự kiểm tra thấy khó hơn lúc đầu nhưng tạo trí nhớ bền lâu hơn nhiều.',
        'Cả hai phương pháp đều cho hiệu quả trí nhớ giống hệt nhau.',
        'Tự kiểm tra chỉ có tác dụng với môn toán chứ không hợp ngoại ngữ.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 2, Khoa nói: "Re-reading feels comfortable, whereas self-testing feels harder at first. Nevertheless, credible studies confirm that memories retrieved under effort last far longer."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'the main exchange between A and B',
        naturalEn: 'the main trade-off between A and B',
        contextVi: 'Đặt bài toán đánh đổi giữa hai lựa chọn không hoàn hảo',
        exampleEn: 'The main trade-off between cramming and spacing is speed versus retention.',
        exampleVi: 'Sự đánh đổi chính giữa học nhồi và học giãn cách là tốc độ so với độ bền trí nhớ.',
      },
      {
        wrongLiteralEn: 'trustable studies say that',
        naturalEn: 'credible studies confirm that',
        contextVi: 'Dẫn chứng khoa học thuyết phục, đáng tin cậy chuẩn B2/C1',
        exampleEn: 'Credible studies confirm that spaced retrieval outperforms passive review.',
        exampleVi: 'Các nghiên cứu đáng tin cậy xác nhận truy xuất giãn cách vượt trội hơn ôn thụ động.',
      },
      {
        wrongLiteralEn: 'memories pulled back with hard work',
        naturalEn: 'memories retrieved under effort',
        contextVi: 'Ký ức được truy xuất có nỗ lực (rút gọn bị động cực tinh tế)',
        exampleEn: 'Memories retrieved under effort form stronger neural pathways.',
        exampleVi: 'Những ký ức được truy xuất có nỗ lực tạo ra đường dẫn thần kinh bền chắc hơn.',
      },
      {
        wrongLiteralEn: 'testing yourself by memory',
        naturalEn: 'active retrieval practice',
        contextVi: 'Phương pháp luyện truy xuất chủ động từ trí nhớ (tự kiểm tra)',
        exampleEn: 'Ten minutes of active retrieval practice beats an hour of highlighting.',
        exampleVi: 'Mười phút luyện truy xuất chủ động thắng hẳn một giờ ngồi gạch highlight.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'active retrieval practice',
        linkedReading: 'AK-tiv ri-TREE-vəl PRAK-tis',
        ipa: '/ˈæktɪv rɪˈtriːvl ˈpræktɪs/',
        stressGuide: 'Nhấn âm 2 TREE của "re-TRIE-val"; âm /iː/ kéo dài rõ.',
        tipVi: 'Phát âm chuẩn /rɪˈtriːvl/ (giống "retrieve") để nói cực mượt khi bàn về khoa học học tập.',
      },
      {
        phraseEn: 'credible studies confirm',
        linkedReading: 'KRE-də-bəl STU-diz kən-FIRM',
        ipa: '/ˈkredəbl ˈstʌdiz kənˈfɜːrm/',
        stressGuide: 'Nhấn âm 1 KRE-, âm 1 STU- và âm 2 FIRM trong "con-FIRM".',
        tipVi: 'Âm "con-" ở "confirm" lướt nhẹ là /kən/, tránh đọc /kɒn/ nặng.',
      },
      {
        phraseEn: 'retrieved under effort',
        linkedReading: 'ri-TREEVD‿un-dər E-fərt',
        ipa: '/rɪˈtriːvd ˈʌndər ˈefərt/',
        stressGuide: 'Nối mượt âm /d/ cuối "retrieved" sang "under": ri-treevd_under.',
        tipVi: 'Dừng nhẹ sau "effort" rồi nhấn giọng ở "last far LON-ger" để chốt câu đầy uy lực.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Tổng Hợp B2 Toàn Diện: Hội Tụ 4 Công Cụ (Trade-off · Whereas · Rút gọn · Consequently)',
        summaryVi:
          'Unit 12 là bài kiểm tra độ chín muồi của toàn lộ trình: kết hợp mọi cấu trúc từ Unit 01–11 để nói mạch lạc 90 giây về bất kỳ chủ đề kiến thức nào.',
        keyPoints: [
          {
            labelVi: 'Nhịp 1 (0–25s) · Đặt bài toán đánh đổi (Trade-off + Whereas)',
            detailVi: 'Nêu hai lựa chọn trái ngược ngay câu đầu để người nghe nắm khung tư duy.',
            exampleEn: 'Re-reading feels comfortable, whereas self-testing feels harder at first.',
            exampleVi: 'Đọc lại tạo cảm giác dễ chịu, trong khi tự kiểm tra thấy khó hơn lúc đầu.',
          },
          {
            labelVi: 'Nhịp 2 (25–65s) · Cơ chế bằng Rút gọn + Bị động',
            detailVi: 'Giải thích vì sao bằng câu gọn sắc ("memories retrieved under effort", "pathways are strengthened").',
            exampleEn: 'Nevertheless, credible studies confirm that memories retrieved under effort last far longer.',
            exampleVi: 'Dẫu vậy, các nghiên cứu đáng tin cậy xác nhận ký ức truy xuất có nỗ lực bền lâu hơn nhiều.',
          },
          {
            labelVi: 'Nhịp 3 (65–90s) · Kết luận ứng dụng + Câu hỏi mở',
            detailVi: 'Chốt bằng "Consequently," và đặt 1 câu hỏi mở sâu sắc kéo người nghe vào cuộc trò chuyện.',
            exampleEn: 'Consequently, pairing short quizzes with sleep is arguably the smartest study habit.',
            exampleVi: 'Hệ quả là kết hợp trắc nghiệm ngắn với giấc ngủ là thói quen học thông minh nhất.',
          },
        ],
        signalContrast: {
          leftTitle: 'Liệt kê phẳng (A2/B1)',
          leftItems: ['Reading is easy. Testing is hard.', 'But testing is better.', 'So we should do tests.'],
          rightTitle: 'Tổng hợp B2+ (90-Second Synthesis)',
          rightItems: ['The main trade-off is... whereas...', 'Nevertheless, credible studies confirm...', 'Consequently, ... is arguably...'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Danh Từ Không Đếm Được "Research" vs "Studies"',
        summaryVi:
          'Một lỗi nhỏ nhưng hay làm tụt điểm độ chuyên nghiệp ở cấp B2 là viết "researches" hoặc "a research".',
        keyPoints: [
          {
            labelVi: 'Credible research shows... / Credible studies confirm...',
            detailVi: 'Dùng "research" (số ít, không -es) khi nói chung; dùng "studies" (đếm được) khi nói nhiều công trình.',
            exampleEn: 'Credible research shows that spacing beats cramming every time.',
            exampleVi: 'Nghiên cứu đáng tin cậy cho thấy học giãn cách luôn thắng học nhồi.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao cảm giác "học thấy khó" (Desirable Difficulty) lại là dấu hiệu não đang nhớ sâu?',
        summaryVi:
          'Chính lý thuyết khoa học đứng sau hệ thống SRS và Active Recall mà bạn đang dùng trên New Language mỗi ngày!',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Tại sao đọc lại một chương sách 5 lần thấy rất quen mắt, nhưng hôm sau đóng sách lại không nhớ gì?',
          titleEn: 'Why does active self-testing beat re-reading five times?',
          passageEn:
            'Passive re-reading creates an illusion of fluency: your eyes recognize the sentences, so your brain assumes it knows them. Active retrieval practice, whereas it feels slower and harder, forces neurons to rebuild the memory trace from scratch. Consequently, memories retrieved under effort are reinforced far more durably than notes merely highlighted.',
          passageVi:
            'Đọc lại thụ động tạo ra ảo giác trôi chảy: mắt bạn nhận ra câu chữ nên não tưởng rằng mình đã thuộc. Ngược lại, luyện truy xuất chủ động tuy có cảm giác chậm và khó hơn nhưng buộc các nơ-ron tái tạo dấu vết ký ức từ đầu. Hệ quả là những ký ức được truy xuất có nỗ lực được củng cố bền vững hơn nhiều so với ghi chú chỉ gạch highlight.',
          takeawayVi:
            'Chúc mừng bạn chạm đích Unit 12! Hãy áp dụng chính nguyên lý này: tự nói 90 giây bằng lời của mình và duy trì 15 phút SRS + Đọc hiểu mỗi ngày.',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'Re-reading is good, testing is good too.',
        rightEn: 'Re-reading feels comfortable, whereas active testing builds durable recall.',
        whyVi: 'Tránh liệt kê phẳng; luôn đặt 2 phương án lên bàn cân "trade-off" để thấy rõ giá trị.',
      },
      {
        wrongEn: 'Credible researches show that...',
        rightEn: 'Credible research shows that... / Credible studies show that...',
        whyVi: '"Research" là danh từ KHÔNG đếm được (không thêm -es); muốn đếm dùng "studies".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Đặt bài toán đánh đổi (Trade-off)',
        patternEn: 'The main trade-off between [A] and [B] is that [A]..., whereas [B]...',
        exampleEn: 'The trade-off is that re-reading feels easy, whereas self-testing builds recall.',
        exampleVi: 'Sự đánh đổi là đọc lại thấy nhẹ nhàng, trong khi tự kiểm tra tạo trí nhớ bền.',
      },
      {
        labelVi: 'Khung 2 · Dẫn chứng đáng tin cậy',
        patternEn: 'Credible studies confirm that [noun + V3] [verb] far longer.',
        exampleEn: 'Credible studies confirm that memories retrieved under effort last far longer.',
        exampleVi: 'Các nghiên cứu đáng tin cậy xác nhận ký ức truy xuất có gắng sức tồn tại lâu hơn.',
      },
      {
        labelVi: 'Khung 3 · Chốt thông điệp 90 giây',
        patternEn: 'Consequently, pairing [habit A] with [habit B] is arguably the smartest approach.',
        exampleEn: 'Consequently, pairing spaced quizzes with deep sleep is arguably the smartest approach.',
        exampleVi: 'Hệ quả là kết hợp trắc nghiệm giãn cách với ngủ sâu là cách thông minh nhất.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Trình bày 90 giây giải thích cho bạn bè: "Vì sao tự kiểm tra (Active Recall) hiệu quả hơn đọc lại sách giáo khoa 5 lần?"',
      durationSec: 90,
      targetPhrases: ['trade-off', 'whereas', 'credible studies', 'Nevertheless', 'Consequently'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u12-lc1',
          audioTextEn: 'What is the main trade-off between highlighting notes and active retrieval practice?',
          promptBefore: 'What is the main',
          promptAfter: 'between highlighting notes and active retrieval practice?',
          answer: 'trade-off',
          options: ['exchange', 'trade-off', 'changing', 'difference-off'],
          translationVi: 'Sự đánh đổi chính giữa gạch highlight ghi chú và luyện truy xuất chủ động là gì?',
          explanationVi: 'Danh từ "trade-off" diễn tả sự đánh đổi giữa hai ưu–nhược điểm của 2 phương án.',
        },
        {
          id: 'u12-lc2',
          audioTextEn: 'Re-reading feels comfortable, whereas self-testing feels harder at first.',
          promptBefore: 'Re-reading feels comfortable,',
          promptAfter: 'self-testing feels harder at first.',
          answer: 'whereas',
          options: ['consequently', 'nevertheless', 'whereas', 'therefore'],
          translationVi: 'Đọc lại tạo cảm giác dễ chịu, trong khi tự kiểm tra thấy khó hơn lúc đầu.',
          explanationVi: 'Đối chiếu song song hai trải nghiệm trong cùng một câu → dùng ", whereas".',
        },
        {
          id: 'u12-lc3',
          audioTextEn: 'Nevertheless, credible studies confirm that memories retrieved under effort last far longer.',
          promptBefore: 'Nevertheless,',
          promptAfter: 'that memories retrieved under effort last far longer.',
          answer: 'credible studies confirm',
          options: ['credible researches confirm', 'trusting studies say', 'credible study confirms', 'credible studies confirm'],
          translationVi: 'Dẫu vậy, các nghiên cứu đáng tin cậy xác nhận rằng ký ức được truy xuất có nỗ lực tồn tại lâu hơn nhiều.',
          explanationVi: 'Không dùng "researches"; dùng "credible studies confirm" (số nhiều, động từ nguyên mẫu).',
        },
      ],
      errorSpotting: [
        {
          id: 'u12-err1',
          instructionVi: 'Chạm vào danh từ không đếm được bị chia sai số nhiều:',
          segments: ['Credible', 'researches', 'confirm that active recall', 'outperforms passive highlighting.'],
          errorIndex: 1,
          correctionEn: 'studies / research',
          fixedSentenceEn: 'Credible studies confirm that active recall outperforms passive highlighting.',
          explanationVi: '"Research" là danh từ không đếm được (không thêm -es); muốn dùng số nhiều hãy dùng "studies".',
        },
        {
          id: 'u12-err2',
          instructionVi: 'Chạm vào cụm rút gọn bị dùng sai V-ing cho nghĩa bị động:',
          segments: ['Memories', 'retrieving under effort', 'last far longer', 'than highlighted notes.'],
          errorIndex: 1,
          correctionEn: 'retrieved under effort',
          fixedSentenceEn: 'Memories retrieved under effort last far longer than highlighted notes.',
          explanationVi: 'Ký ức ĐƯỢC truy xuất (nghĩa bị động) → dùng phân từ hai V3 ("retrieved under effort").',
        },
        {
          id: 'u12-err3',
          instructionVi: 'Chạm vào cụm dùng sai dấu câu (comma splice) trước "consequently":',
          segments: ['Self-testing strengthens neural pathways', ', consequently,', 'short daily quizzes', 'beat marathon cramming.'],
          errorIndex: 1,
          correctionEn: '; consequently,',
          fixedSentenceEn: 'Self-testing strengthens neural pathways; consequently, short daily quizzes beat marathon cramming.',
          explanationVi: 'Trước "consequently" phải dùng dấu chấm (.) hoặc chấm phẩy (;).',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Nhịp 1 (Trade-off): "The main trade-off between re-reading and active recall is comfort versus long-term memory. Re-reading feels easy, whereas self-testing feels harder at first."',
          'Nhịp 2 (Khoa học + Rút gọn): "Nevertheless, credible studies confirm that memories retrieved under effort are encoded far more durably, because your brain rebuilds the pathway instead of just recognizing familiar lines."',
          'Nhịp 3 (Kết luận): "Consequently, pairing ten minutes of daily quizzes with good sleep is arguably the smartest way to master English."',
        ],
        modelAnswerEn:
          'The main trade-off between re-reading a textbook and practicing active recall is short-term comfort versus long-term retention. Re-reading feels smooth and reassuring, whereas self-testing feels slower and harder at first. Nevertheless, credible studies confirm that memories retrieved under effort last far longer, because recalling an answer strengthens the neural pathway itself. Consequently, replacing passive highlighting with ten minutes of spaced quizzes each day is arguably the smartest way to learn.',
        modelAnswerVi:
          'Sự đánh đổi chính giữa đọc lại sách giáo khoa và luyện truy xuất chủ động là cảm giác dễ chịu trước mắt đổi lấy trí nhớ dài hạn. Đọc lại cho cảm giác trôi chảy và yên tâm, trong khi tự kiểm tra thấy chậm và khó hơn lúc đầu. Dẫu vậy, các nghiên cứu đáng tin cậy xác nhận những ký ức được truy xuất có nỗ lực tồn tại lâu hơn nhiều, vì việc tự nhớ lại đáp án giúp củng cố chính đường dẫn thần kinh. Hệ quả là thay việc gạch highlight thụ động bằng 10 phút tự kiểm tra giãn cách mỗi ngày có thể coi là cách học thông minh nhất.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-memory-b2', titleVi: 'Vì sao tự kiểm tra hiệu quả hơn đọc lại sách 5 lần?', code: 'SCI-34 · B2' },
      { id: 'en-sci-sleep', titleVi: 'Não bộ thực sự làm gì trong lúc bạn đang ngủ say?', code: 'SCI-11 · A2+' },
    ],
  },
};
