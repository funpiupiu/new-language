export interface ListeningClozeItem {
  id: string;
  audioTextEn: string;
  promptBefore: string;
  promptAfter: string;
  answer: string;
  options: string[];
  translationVi: string;
  explanationVi: string;
}

export interface ErrorSpottingItem {
  id: string;
  instructionVi: string;
  segments: string[];
  errorIndex: number;
  correctionEn: string;
  fixedSentenceEn: string;
  explanationVi: string;
}

export interface LectureChapter {
  code: string;
  titleVi: string;
  summaryVi: string;
  keyPoints: Array<{
    labelVi: string;
    detailVi: string;
    exampleEn?: string;
    exampleVi?: string;
  }>;
  signalContrast?: {
    leftTitle: string;
    leftItems: string[];
    rightTitle: string;
    rightItems: string[];
  };
  scienceSpotlight?: {
    questionVi: string;
    titleEn: string;
    passageEn: string;
    passageVi: string;
    takeawayVi: string;
  };
}

export interface EnglishLectureDepth {
  coreConceptVi: string;
  scenarioBriefVi?: {
    settingVi: string;
    listenGoalVi: string;
  };
  listeningCheck?: {
    questionVi: string;
    options: string[];
    correctIndex: number;
    explanationVi: string;
  };
  collocationMatrix?: Array<{
    wrongLiteralEn: string;
    naturalEn: string;
    contextVi: string;
    exampleEn: string;
    exampleVi: string;
  }>;
  pronunciationCoaching?: Array<{
    phraseEn: string;
    linkedReading: string;
    ipa: string;
    stressGuide: string;
    tipVi: string;
  }>;
  lectureChapters?: LectureChapter[];
  vietnameseMistakes: Array<{
    wrongEn: string;
    rightEn: string;
    whyVi: string;
  }>;
  sentenceFrames: Array<{
    labelVi: string;
    patternEn: string;
    exampleEn: string;
    exampleVi: string;
  }>;
  speakingChallenge: {
    promptVi: string;
    durationSec: number;
    targetPhrases: string[];
  };
  practiceLab?: {
    listeningCloze: ListeningClozeItem[];
    errorSpotting: ErrorSpottingItem[];
    speakingGuide: {
      stepsVi: string[];
      modelAnswerEn: string;
      modelAnswerVi: string;
    };
  };
  relatedReadings: Array<{
    id: string;
    titleVi: string;
    code: string;
  }>;
}

export const ENGLISH_LECTURE_NOTES: Record<string, EnglishLectureDepth> = {
  'en-b1-u1': {
    coreConceptVi:
      'Người bản xứ phân biệt rạch ròi giữa "quy luật ổn định / sự thật khoa học" (Present Simple) và "trạng thái thử nghiệm tạm thời quanh hiện tại" (Present Continuous), đồng thời nói theo nguyên cụm Động từ + Danh từ (Collocation) thay vì dịch từng chữ từ Tiếng Việt.',
    scenarioBriefVi: {
      settingVi:
        'Buổi trao đổi ngắn 2 phút giữa Linh (Product Lead) và David (Design Partner) về việc chuyển từ họp dài sang viết bản tóm tắt ngắn.',
      listenGoalVi:
        'Hãy bật chế độ "Nghe mù" trước 1 lượt: lắng nghe xem bình thường nhóm ra quyết định vào ngày nào, và tuần này họ đang thử nghiệm thay đổi gì.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Vì sao nhóm của Linh đạt được đồng thuận (reach a consensus) nhanh hơn trong tuần này?',
      options: [
        'Vì họ hủy toàn bộ cuộc họp thứ Sáu trong cả quý.',
        'Vì hai kỹ sư chủ động viết bản tóm tắt ngắn gọn thay vì họp dài.',
        'Vì David tự ra quyết định sản phẩm một mình.',
        'Vì họ kéo dài buổi họp nhanh lên 30 phút mỗi ngày.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 3, Linh nói: "two engineers even took the initiative to write concise notes, so we reach a consensus much faster."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'do a decision / give a decision',
        naturalEn: 'make a decision / reach a decision',
        contextVi: 'Đưa ra quyết định (công việc & đời sống)',
        exampleEn: 'We rarely make good decisions when we feel rushed.',
        exampleVi: 'Chúng ta hiếm khi đưa ra quyết định tốt khi bị vội vã.',
      },
      {
        wrongLiteralEn: 'be active to write notes',
        naturalEn: 'take the initiative to write notes',
        contextVi: 'Chủ động đi bước đầu mà không đợi nhắc',
        exampleEn: 'She took the initiative to summarize the key risks before the call.',
        exampleVi: 'Cô ấy đã chủ động tóm tắt các rủi ro chính trước cuộc gọi.',
      },
      {
        wrongLiteralEn: 'arrive at / get a same opinion',
        naturalEn: 'reach a consensus / build consensus',
        contextVi: 'Đạt được sự đồng thuận chung của cả nhóm',
        exampleEn: 'Clear data helps a team reach a consensus without endless debate.',
        exampleVi: 'Dữ liệu rõ ràng giúp cả nhóm đạt đồng thuận mà không tranh luận bất tận.',
      },
      {
        wrongLiteralEn: 'watch carefully to details',
        naturalEn: 'pay close attention to details',
        contextVi: 'Chú ý kỹ lưỡng vào chi tiết quan trọng',
        exampleEn: 'Please pay close attention to how the verb changes with "this week".',
        exampleVi: 'Hãy chú ý kỹ cách động từ thay đổi khi đi kèm cụm "this week".',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'make a decision',
        linkedReading: 'make_a de-CI-sion',
        ipa: '/meɪk ə dɪˈsɪʒ.ən/',
        stressGuide: 'Nhấn mạnh âm tiết thứ 2: de-CI-sion (đọc /ʒ/ mềm, không đọc /s/)',
        tipVi: 'Âm /k/ cuối "make" nối mượt sang "a" thành /meɪ-kə/, không tách rời cứng nhắc.',
      },
      {
        phraseEn: 'fresh perspective',
        linkedReading: 'fresh per-SPEC-tive',
        ipa: '/freʃ pərˈspek.tɪv/',
        stressGuide: 'Nhấn mạnh gốc Latin: per-SPEC-tive (âm 2)',
        tipVi: 'Âm đầu "per-" đọc lướt nhẹ /pər/, dồn lực hơi vào "SPEC" và bật nhẹ âm /v/ cuối.',
      },
      {
        phraseEn: 'took the initiative',
        linkedReading: 'took the_i-NI-tia-tive',
        ipa: '/tʊk ði ɪˈnɪʃ.ə.tɪv/',
        stressGuide: 'Nhấn âm 2: i-NI-tia-tive (4 âm tiết)',
        tipVi: 'Vì "initiative" bắt đầu bằng nguyên âm /ɪ/, mạo từ "the" đọc là /ðiː/ và nối nhẹ sang /ɪ/.',
      },
      {
        phraseEn: 'stay consistent',
        linkedReading: 'stay con-SIS-tent',
        ipa: '/steɪ kənˈsɪs.tənt/',
        stressGuide: 'Nhấn âm 2: con-SIS-tent (không nhấn âm 1)',
        tipVi: 'Tránh đọc "CON-sistent" kiểu Việt hóa; âm đầu "con-" hạ thấp thành /kən/.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Bản chất tư duy: Quy luật Ổn định vs Khung Tạm thời',
        summaryVi:
          'Sai lầm lớn nhất khi học thì ở trường là nghĩ Present Continuous chỉ dùng cho "hành động ngay giây phút nói". Thực tế, người bản xứ dùng nó cho MỌI thử nghiệm, dự án hoặc thay đổi đang diễn ra trong một khung thời gian tạm thời (tuần này, tháng này, quý này).',
        keyPoints: [
          {
            labelVi: '1. Present Simple = Bản đồ mặc định (Default Mode)',
            detailVi:
              'Dùng cho thói quen lặp lại, lịch cố định, quy trình nhóm và mọi quy luật tự nhiên / khoa học luôn đúng.',
            exampleEn: 'Usually we make product decisions on Fridays.',
            exampleVi: 'Thường thì chúng tôi ra quyết định sản phẩm vào thứ Sáu.',
          },
          {
            labelVi: '2. Present Continuous = Chế độ Thử nghiệm Tạm thời (Temporary Mode)',
            detailVi:
              'Dùng khi bạn muốn đối chiếu sự thay đổi hiện tại với nếp cũ — dù ngay giây phút nói bạn không hề đang làm việc đó.',
            exampleEn: 'This week we are testing a shorter review cycle.',
            exampleVi: 'Tuần này chúng tôi đang thử nghiệm chu kỳ duyệt ngắn hơn.',
          },
        ],
        signalContrast: {
          leftTitle: 'Present Simple (Ổn định / Quy luật)',
          leftItems: ['usually / normally', 'always / rarely', 'every Friday', 'whenever + fact'],
          rightTitle: 'Present Continuous (Tạm thời / Đang thử)',
          rightItems: ['this week / this month', 'for now / currently', 'these days', 'at the moment'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Cạm bẫy Động từ Trạng thái (Stative Verbs) — Khi nào CẤM dùng V-ing?',
        summaryVi:
          'Trong Tiếng Anh, các động từ chỉ nhận thức, cảm xúc, sở thích hoặc trạng thái tinh thần (know, prefer, understand, believe, seem, make sense) mô tả một TRẠNG THÁI, không phải hành động có thể bật/tắt theo giây — vì vậy KHÔNG chia V-ing.',
        keyPoints: [
          {
            labelVi: 'Nhóm Nhận thức & Sở thích (know, believe, prefer, understand)',
            detailVi:
              'Dù bạn muốn nói "Bây giờ tôi đang biết / mọi người đang thích ít họp hơn", vẫn PHẢI dùng Present Simple.',
            exampleEn: 'I know everyone prefers fewer calls.',
            exampleVi: 'Tôi biết mọi người đều thích ít cuộc gọi hơn. (KHÔNG nói: I am knowing...)',
          },
          {
            labelVi: 'Phân biệt nhanh: "think" (quan điểm) vs "think" (đang cân nhắc)',
            detailVi:
              '"I think this works" (nêu quan điểm → Simple) khác với "I am thinking about changing my routine" (đang suy nghĩ cân nhắc → Continuous).',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Khoa học Đời sống: Vì sao 15 phút đều đặn mỗi ngày thắng 3 tiếng học dồn?',
        summaryVi:
          'Hãy quan sát cách một đoạn khoa học thực tế kết hợp Present Simple (quy luật sinh học của não) với Present Continuous (thử nghiệm thói quen hiện tại của chính bạn).',
        keyPoints: [
          {
            labelVi: 'Ứng dụng Đọc & Nghe Khoa học',
            detailVi:
              'Trong bài đọc "10 vạn câu hỏi vì sao", câu giải thích cơ chế luôn dùng Present Simple (strengthens, wraps, fires); còn câu mô tả quá trình bạn đang áp dụng hôm nay dùng Present Continuous.',
          },
        ],
        scienceSpotlight: {
          questionVi: '10 Vạn Câu Hỏi Vì Sao · Khoa học Thần kinh (Neuroplasticity)',
          titleEn: 'Why do small daily habits rewire the brain faster than rare marathon sessions?',
          passageEn:
            'Every time you repeat a small habit, your brain fires the same neural pathway and wraps it in a thin layer called myelin. That insulation makes signals travel faster and more accurately. Cramming once a week gives your brain too little repetition to lock the pattern in. That is why many learners are shifting from three-hour weekend marathons to fifteen focused minutes every morning.',
          passageVi:
            'Mỗi khi bạn lặp lại một thói quen nhỏ, não bộ kích hoạt cùng một đường dẫn thần kinh và bọc quanh nó một lớp mỏng gọi là myelin. Lớp cách điện đó giúp tín hiệu truyền đi nhanh và chính xác hơn. Học dồn một lần mỗi tuần không đủ tần suất lặp để não khóa chặt mô hình. Đó là lý do nhiều người học hiện nay đang chuyển từ những buổi học dồn 3 tiếng cuối tuần sang 15 phút tập trung mỗi sáng.',
          takeawayVi:
            'Chú ý trục thì trong đoạn trên: "repeat / fires / wraps / makes / gives" dùng Present Simple (quy luật não bộ bất biến), còn "are shifting" dùng Present Continuous (xu hướng chuyển dịch đang diễn ra hiện nay).',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'We will do a decision tomorrow.',
        rightEn: 'We will make a decision tomorrow.',
        whyVi: 'Tiếng Việt nói "làm/ra quyết định", nhưng Tiếng Anh bắt buộc dùng "make a decision" hoặc "reach a decision".',
      },
      {
        wrongEn: 'This week we test a new schedule.',
        rightEn: 'This week we are testing a new schedule.',
        whyVi: 'Có khung thời gian tạm thời ("this week") đang thử nghiệm → dùng Present Continuous.',
      },
      {
        wrongEn: 'I am knowing everyone is preferring shorter meetings.',
        rightEn: 'I know everyone prefers shorter meetings.',
        whyVi: '"know" và "prefer" là động từ trạng thái (Stative Verbs) → KHÔNG chia tiếp diễn (-ing).',
      },
      {
        wrongEn: 'She always pay close attention to details.',
        rightEn: 'She always pays close attention to details.',
        whyVi: 'Chủ ngữ ngôi thứ 3 số ít ("She") ở Present Simple BẮT BUỘC thêm "-s" → "pays".',
      },
      {
        wrongEn: 'Two engineers were active to write concise notes.',
        rightEn: 'Two engineers took the initiative to write concise notes.',
        whyVi: 'Tránh dịch sát "chủ động = be active to"; dùng collocation chuẩn "take the initiative to + V".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Đối chiếu thói quen vs tuần này',
        patternEn: 'Usually we [V1], but this week we are [V-ing].',
        exampleEn: 'Usually we review briefs on Fridays, but this week we are testing a shorter cycle.',
        exampleVi: 'Thường thì thứ Sáu ta duyệt tóm tắt, nhưng tuần này ta đang thử chu kỳ ngắn hơn.',
      },
      {
        labelVi: 'Khung 2 · Kêu gọi đồng thuận',
        patternEn: 'Before we make a decision, let us reach a consensus on [topic].',
        exampleEn: 'Before we make a decision, let us reach a consensus on the core goal.',
        exampleVi: 'Trước khi ra quyết định, hãy đạt đồng thuận về mục tiêu cốt lõi.',
      },
      {
        labelVi: 'Khung 3 · Chủ động nhận việc',
        patternEn: 'I will take the initiative to [action] and keep everyone aligned.',
        exampleEn: 'I will take the initiative to draft the summary and keep everyone aligned.',
        exampleVi: 'Tôi sẽ chủ động phác thảo bản tóm tắt để mọi người cùng nắm.',
      },
      {
        labelVi: 'Khung 4 · Giải thích quy luật khoa học & thói quen',
        patternEn: 'Whenever you [Present Simple], your brain [V-s], so staying consistent always beats [X].',
        exampleEn: 'Whenever you practice for fifteen minutes, your brain strengthens the habit, so staying consistent always beats cramming.',
        exampleVi: 'Mỗi khi bạn luyện 15 phút, não củng cố thói quen, nên giữ sự đều đặn luôn thắng việc học dồn.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Nói trong 45–60 giây mô tả 1 thói quen làm việc/học tập hàng ngày của bạn, 1 điều bạn đang thử thay đổi tuần này, và vì sao sự đều đặn quan trọng.',
      durationSec: 60,
      targetPhrases: ['Usually', 'this week', 'make a decision', 'pay close attention', 'stay consistent'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u1-lc-1',
          audioTextEn: 'Usually we make product decisions on Fridays, but this week we are testing a shorter review cycle.',
          promptBefore: 'Usually we',
          promptAfter: 'on Fridays, but this week we are testing a shorter review cycle.',
          answer: 'make product decisions',
          options: ['do product decisions', 'give product decisions', 'make product decisions', 'are making product decisions'],
          translationVi: 'Thường thì chúng tôi ra quyết định sản phẩm vào thứ Sáu, nhưng tuần này chúng tôi đang thử nghiệm chu kỳ duyệt ngắn hơn.',
          explanationVi: 'Collocation chuẩn "make decisions" + Present Simple vì có trạng từ tần suất "Usually".',
        },
        {
          id: 'u1-lc-2',
          audioTextEn: 'Two engineers took the initiative to write concise notes, so we reach a consensus much faster.',
          promptBefore: 'Two engineers',
          promptAfter: 'to write concise notes, so we reach a consensus much faster.',
          answer: 'took the initiative',
          options: ['made the initiative', 'took the initiative', 'were active', 'paid the initiative'],
          translationVi: 'Hai kỹ sư đã chủ động viết ghi chú súc tích, nên chúng tôi đạt được đồng thuận nhanh hơn nhiều.',
          explanationVi: 'Quá khứ của "take the initiative" là "took the initiative" (chủ động khởi xướng).',
        },
        {
          id: 'u1-lc-3',
          audioTextEn: 'I know everyone prefers fewer calls, so we are keeping daily stand-ups under ten minutes for now.',
          promptBefore: 'I know everyone prefers fewer calls, so we',
          promptAfter: 'daily stand-ups under ten minutes for now.',
          answer: 'are keeping',
          options: ['keep', 'kept', 'am keeping', 'are keeping'],
          translationVi: 'Tôi biết mọi người đều thích ít cuộc gọi hơn, nên tạm thời chúng tôi đang giữ buổi họp nhanh hàng ngày dưới mười phút.',
          explanationVi: 'Cụm "for now" (tạm thời lúc này) báo hiệu khung thời gian tạm thời → dùng Present Continuous ("are keeping").',
        },
      ],
      errorSpotting: [
        {
          id: 'u1-es-1',
          instructionVi: 'Chạm vào cụm bị SAI trong câu dưới đây (lỗi dịch từng chữ từ Tiếng Việt):',
          segments: ['Before we', 'do a decision,', 'let us check', 'all the data.'],
          errorIndex: 1,
          correctionEn: 'make a decision,',
          fixedSentenceEn: 'Before we make a decision, let us check all the data.',
          explanationVi: 'Không dùng "do a decision". Cụm bản xứ luôn là "make a decision" hoặc "reach a decision".',
        },
        {
          id: 'u1-es-2',
          instructionVi: 'Chạm vào cụm bị SAI về thì (khung thử nghiệm tạm thời trong tuần này):',
          segments: ['Normally I read', 'at night, but', 'this week I try', 'fifteen minutes each morning.'],
          errorIndex: 2,
          correctionEn: 'this week I am trying',
          fixedSentenceEn: 'Normally I read at night, but this week I am trying fifteen minutes each morning.',
          explanationVi: '"this week" tương phản với thói quen cũ ("Normally") → phải chia Present Continuous: "I am trying".',
        },
        {
          id: 'u1-es-3',
          instructionVi: 'Chạm vào cụm bị SAI về Động từ Trạng thái (Stative Verb):',
          segments: ['I am knowing', 'that short daily practice', 'builds stronger', 'memory pathways.'],
          errorIndex: 0,
          correctionEn: 'I know',
          fixedSentenceEn: 'I know that short daily practice builds stronger memory pathways.',
          explanationVi: '"know" là động từ trạng thái chỉ nhận thức, không chia ở dạng tiếp diễn (-ing).',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Bước 1 (15s · Thói quen cũ): Mở đầu bằng "Usually I..." để mô tả nếp làm việc hoặc học tập hàng ngày của bạn.',
          'Bước 2 (20s · Thử nghiệm tuần này): Chuyển sang "But this week I am..." để nói về 1 thay đổi tạm thời bạn đang thử.',
          'Bước 3 (20s · Góc nhìn & Kết luận): Dùng ít nhất 1 collocation ("pay close attention", "make a decision", "stay consistent") để giải thích vì sao cách mới hiệu quả.',
        ],
        modelAnswerEn:
          'Usually I review my tasks late at night, and I often feel too tired to make good decisions. But this week I am testing a new fifteen-minute morning routine. I pay close attention to my top two priorities before opening any messages. It gives me a fresh perspective, and I know staying consistent with small habits always beats rushing at the end of the day.',
        modelAnswerVi:
          'Thường thì tôi xem lại công việc vào tối muộn và hay thấy quá mệt để ra quyết định tốt. Nhưng tuần này tôi đang thử một thói quen 15 phút buổi sáng. Tôi chú ý kỹ vào hai ưu tiên hàng đầu trước khi mở bất kỳ tin nhắn nào. Cách này cho tôi một góc nhìn mới mẻ, và tôi biết duy trì sự đều đặn với những thói quen nhỏ luôn hiệu quả hơn việc vội vã cuối ngày.',
      },
    },
    relatedReadings: [
      { id: 'en-r1-routine', titleVi: 'Sức mạnh thầm lặng của thói quen buổi sáng', code: 'ESSAY 01' },
      { id: 'en-sci-sleep', titleVi: 'Não bộ thực sự làm gì trong lúc bạn đang ngủ say?', code: 'SCI-11 · A2+' },
    ],
  },
  'en-b1-u2': {
    coreConceptVi:
      'Past Simple đóng khung một sự kiện đã kết thúc trọn vẹn ở mốc thời gian xác định trong quá khứ; ngược lại, Present Perfect bắc một cây cầu từ hành động quá khứ nối thẳng tới kết quả còn nóng hổi ở hiện tại.',
    vietnameseMistakes: [
      {
        wrongEn: 'I have launched the app last month.',
        rightEn: 'I launched the app last month.',
        whyVi: 'Đã có mốc thời gian cụ thể kết thúc ("last month", "in 2024", "yesterday") → CẤM dùng Present Perfect.',
      },
      {
        wrongEn: 'Since April, we streamlined onboarding.',
        rightEn: 'Since April, we have streamlined onboarding.',
        whyVi: 'Có "since + mốc quá khứ" (kéo dài tới hiện tại) → bắt buộc dùng Present Perfect.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Báo cáo cột mốc + kết quả hiện tại',
        patternEn: 'We [Past Simple] in [month], and since then we have [V3].',
        exampleEn: 'We redesigned the guide in May, and since then we have cut support tickets in half.',
        exampleVi: 'Ta thiết kế lại hướng dẫn vào tháng 5, và từ đó đã giảm một nửa phiếu hỗ trợ.',
      },
      {
        labelVi: 'Khung 2 · Hỏi kinh nghiệm tích lũy',
        patternEn: 'Have you ever noticed how [noun] affects [noun]?',
        exampleEn: 'Have you ever noticed how morning light affects your focus?',
        exampleVi: 'Bạn đã bao giờ để ý ánh nắng sáng ảnh hưởng tới sự tập trung thế nào chưa?',
      },
      {
        labelVi: 'Khung 3 · Làm rõ vấn đề trước khi hành động',
        patternEn: 'Let us clarify [the root cause] before we [action].',
        exampleEn: 'Let us clarify the bottleneck before we streamline the workflow.',
        exampleVi: 'Hãy làm rõ điểm nghẽn trước khi tinh gọn quy trình.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Kể trong 60 giây về 1 kỹ năng bạn bắt đầu học trước đây và kết quả bạn đã đạt được tới hôm nay.',
      durationSec: 60,
      targetPhrases: ['started', 'since then', 'have improved', 'milestone'],
    },
    relatedReadings: [
      { id: 'en-r2-decisions', titleVi: 'Nghệ thuật ra quyết định trong điều kiện bất định', code: 'ESSAY 02' },
    ],
  },
  'en-b2-u3': {
    coreConceptVi:
      'Tiếng Anh phân tách độ chắc chắn của giả định bằng thì động từ: Type 1 (có thật, khả thi) dùng Hiện tại + will; Type 2 (giả định trái thực tế hoặc đề xuất thận trọng) lùi về Quá khứ + would/could.',
    vietnameseMistakes: [
      {
        wrongEn: 'If we will cut two charts, the deadline is feasible.',
        rightEn: 'If we cut two charts, the deadline will be feasible.',
        whyVi: 'Trong mệnh đề "If" loại 1 KHÔNG bao giờ dùng "will" — chỉ dùng Hiện tại Đơn.',
      },
      {
        wrongEn: 'If I am you, I would mitigate that risk.',
        rightEn: 'If I were you, I would mitigate that risk.',
        whyVi: 'Giả định không có thật ở hiện tại (Type 2) dùng "were" cho mọi ngôi + "would".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Đề xuất phương án đánh đổi (Type 1)',
        patternEn: 'If we [Present Simple], [result] will remain feasible.',
        exampleEn: 'If we ship the core module first, our July launch will remain feasible.',
        exampleVi: 'Nếu ta phát hành phần lõi trước, lịch ra mắt tháng 7 sẽ vẫn khả thi.',
      },
      {
        labelVi: 'Khung 2 · Giả định thận trọng (Type 2)',
        patternEn: 'Assuming we [Past Simple], we would mitigate [risk].',
        exampleEn: 'Assuming we added offline packs, we would mitigate rural connectivity issues.',
        exampleVi: 'Giả sử ta thêm gói offline, ta sẽ giảm thiểu được lỗi mạng vùng xa.',
      },
      {
        labelVi: 'Khung 3 · Kế hoạch dự phòng',
        patternEn: 'Under pressure, we need a clear contingency plan in case [event].',
        exampleEn: 'Under pressure, we need a clear contingency plan in case traffic spikes.',
        exampleVi: 'Dưới áp lực, ta cần phương án dự phòng rõ ràng phòng khi lượng truy cập tăng vọt.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Nói 60 giây giả sử bạn có thêm 1 giờ rảnh mỗi ngày: bạn sẽ dùng nó thế nào để cải thiện Tiếng Anh?',
      durationSec: 60,
      targetPhrases: ['If I had', 'would', 'feasible', 'mitigate'],
    },
    relatedReadings: [
      { id: 'en-r3-feedback', titleVi: 'Phản biện thẳng thắn mà vẫn giữ thiện chí', code: 'ESSAY 03' },
    ],
  },
  'en-b2-u4': {
    coreConceptVi:
      'Người đạt trình độ B2+ không bác bỏ thẳng thừng ("You are wrong") mà dùng công thức 2 bước: Công nhận giá trị đối phương ("see real merit", "valid point") rồi mới đặt điều kiện lưu ý ("with one caveat", "nevertheless").',
    vietnameseMistakes: [
      {
        wrongEn: 'Your idea is wrong because it is too expensive.',
        rightEn: 'I see real merit in your idea, with one caveat regarding the cost.',
        whyVi: 'Bác bỏ trực diện dễ gây phòng thủ; công thức 2 bước giữ thiện chí mà vẫn bảo vệ lập luận.',
      },
      {
        wrongEn: 'It is ambitious, however, we delivered on time.',
        rightEn: 'It is ambitious; nevertheless, we delivered on time.',
        whyVi: 'Tránh lỗi comma splice khi dùng "however/nevertheless" — phải có dấu chấm hoặc chấm phẩy phía trước.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Phản biện 2 bước chuẩn Executive',
        patternEn: 'I see real merit in [X]; with one caveat, though: [concern].',
        exampleEn: 'I see real merit in adding voice chat; with one caveat, though: it requires HTTPS.',
        exampleVi: 'Tôi thấy voice chat rất giá trị; tuy nhiên có một lưu ý: nó đòi hỏi HTTPS.',
      },
      {
        labelVi: 'Khung 2 · Giảm nhẹ khẳng định (Hedging)',
        patternEn: 'Teams tend to [verb], which arguably [effect].',
        exampleEn: 'Teams tend to underestimate QA time, which arguably delays launches.',
        exampleVi: 'Các nhóm thường đánh giá thấp thời gian QA, điều đó có thể làm trễ ngày ra mắt.',
      },
      {
        labelVi: 'Khung 3 · Nhượng bộ sắc bén',
        patternEn: 'You raise a valid point about [A]. Nevertheless, [B].',
        exampleEn: 'You raise a valid point about speed. Nevertheless, accuracy comes first.',
        exampleVi: 'Bạn nêu điểm rất xác đáng về tốc độ. Dẫu vậy, độ chính xác vẫn là ưu tiên số 1.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Thực hành phản biện 60 giây trước đề xuất: "Nên bỏ hoàn toàn bài kiểm tra định kỳ vì gây áp lực".',
      durationSec: 60,
      targetPhrases: ['see real merit', 'valid point', 'with one caveat', 'Nevertheless'],
    },
    relatedReadings: [
      { id: 'en-r3-feedback', titleVi: 'Phản biện thẳng thắn mà vẫn giữ thiện chí', code: 'ESSAY 03' },
    ],
  },
  'en-a2-u5': {
    coreConceptVi:
      'Mọi quy luật khoa học và sự thật tự nhiên ("Ánh sáng xanh tán xạ mạnh hơn", "Nước bốc hơi khi nóng") đều dùng Hiện tại Đơn (Present Simple) vì chúng đúng ở mọi thời điểm — chỉ dùng V-ing khi mô tả thứ đang diễn ra ngay trước mắt.',
    vietnameseMistakes: [
      {
        wrongEn: 'Earth’s atmosphere scatter blue light.',
        rightEn: 'Earth’s atmosphere scatters blue light.',
        whyVi: 'Chủ ngữ số ít ("atmosphere", "water", "sunlight") ở Hiện tại Đơn BẮT BUỘC thêm -s/-es.',
      },
      {
        wrongEn: 'Water is boiling at 100 degrees Celsius.',
        rightEn: 'Water boils at 100 degrees Celsius.',
        whyVi: 'Đây là quy luật vật lý bất biến, không phải cảnh cái ấm đang sôi ngay lúc nói.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Giải thích quy luật tự nhiên',
        patternEn: '[Subject] [Verb-s/es] because [scientific reason].',
        exampleEn: 'Blue light scatters easily because it travels in short wavelengths.',
        exampleVi: 'Ánh sáng xanh dễ tán xạ vì nó truyền đi theo các bước sóng ngắn.',
      },
      {
        labelVi: 'Khung 2 · Mô tả hiện tượng đang quan sát',
        patternEn: 'Look closely—[subject] is [V-ing] right now.',
        exampleEn: 'Look closely—the warm steam is condensing on the cool glass.',
        exampleVi: 'Nhìn kỹ kìa — hơi nước ấm đang ngưng tụ trên mặt kính mát.',
      },
      {
        labelVi: 'Khung 3 · Hỏi "Tại sao?" tự nhiên',
        patternEn: 'Why does [A] happen when [B] occurs?',
        exampleEn: 'Why does the sky turn orange when the sun sets?',
        exampleVi: 'Tại sao bầu trời chuyển màu cam khi mặt trời lặn?',
      },
    ],
    speakingChallenge: {
      promptVi: 'Giải thích trong 45 giây bằng Hiện tại Đơn vì sao bầu trời ban trưa màu xanh còn hoàng hôn màu đỏ cam.',
      durationSec: 45,
      targetPhrases: ['atmosphere', 'scatters', 'wavelengths', 'reaches'],
    },
    relatedReadings: [
      { id: 'en-sci-sky', titleVi: 'Vì sao bầu trời màu xanh — còn hoàng hôn lại đỏ rực?', code: 'SCI-1 · A2+' },
      { id: 'en-sci-rainbow', titleVi: 'Vì sao cầu vồng cong hình vòm và có bảy màu?', code: 'SCI-6 · A2' },
    ],
  },
  'en-b1-u6': {
    coreConceptVi:
      'Khi kể lại trải nghiệm hoặc chuỗi thí nghiệm, Past Continuous vẽ phông nền đang diễn ra, còn Past Simple là sự kiện cắt ngang; kết hợp "trigger a reaction" và "in turn" để nối chuỗi nhân–quả như hiệu ứng domino.',
    vietnameseMistakes: [
      {
        wrongEn: 'I walked home when lightning flashed.',
        rightEn: 'I was walking home when lightning flashed.',
        whyVi: 'Hành động đi bộ đang kéo dài làm nền khi tia chớp lóe lên → dùng Past Continuous.',
      },
      {
        wrongEn: 'Lack of sleep makes a stress reaction.',
        rightEn: 'Lack of sleep triggers a stress reaction.',
        whyVi: 'Collocation chuẩn sinh học: "trigger a reaction" (kích hoạt một phản ứng), không dùng "make".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Kể sự cố cắt ngang',
        patternEn: 'While I was [V-ing], [sudden event] happened.',
        exampleEn: 'While I was reading late at night, I suddenly felt overwhelming fatigue.',
        exampleVi: 'Trong lúc đang đọc sách khuya, tôi bỗng thấy mệt rã rời.',
      },
      {
        labelVi: 'Khung 2 · Nối chuỗi domino nhân–quả',
        patternEn: '[A] blocks [B], which in turn [causes C].',
        exampleEn: 'Caffeine blocks sleep receptors, which in turn hides your tiredness.',
        exampleVi: 'Caffeine chặn thụ thể ngủ, điều đó lần lượt che giấu cơn mệt.',
      },
      {
        labelVi: 'Khung 3 · Kích hoạt phản ứng cơ thể',
        patternEn: '[Trigger] can trigger a [reaction] that [effect].',
        exampleEn: 'Skipping deep sleep triggers a stress reaction that hurts focus.',
        exampleVi: 'Bỏ giấc ngủ sâu kích hoạt phản ứng căng thẳng làm hại sự tập trung.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Kể lại trong 60 giây một lần bạn bị mất ngủ hoặc mệt mỏi và giải thích cơ chế nhân–quả phía sau.',
      durationSec: 60,
      targetPhrases: ['was working', 'fatigue', 'receptors', 'in turn'],
    },
    relatedReadings: [
      { id: 'en-sci-sleep', titleVi: 'Não bộ thực sự làm gì trong lúc bạn đang ngủ say?', code: 'SCI-11 · A2+' },
      { id: 'en-sci-lightning', titleVi: 'Vì sao ta thấy tia chớp trước khi nghe tiếng sấm?', code: 'SCI-7 · A2' },
    ],
  },
  'en-b1-u7': {
    coreConceptVi:
      'Để bài giải thích kiến thức hấp dẫn, hãy bắt đầu bằng việc đính chính hiểu lầm ("Contrary to popular belief") rồi dùng các từ điều chỉnh cường độ so sánh chính xác ("far faster", "much bigger role", "slightly cooler").',
    vietnameseMistakes: [
      {
        wrongEn: 'Sound travels very faster in steel than in air.',
        rightEn: 'Sound travels far faster in steel than in air.',
        whyVi: 'TUYỆT ĐỐI không dùng "very" trước so sánh hơn; dùng "much / far / significantly".',
      },
      {
        wrongEn: 'Opposite to common think, summer is not closer to the Sun.',
        rightEn: 'Contrary to popular belief, Earth is not closer to the Sun in summer.',
        whyVi: 'Cụm thành ngữ chuẩn học thuật & đời sống là "Contrary to popular belief".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Đính chính hiểu lầm phổ biến',
        patternEn: 'Contrary to popular belief, [A] does not [myth]; instead, [truth].',
        exampleEn: 'Contrary to popular belief, yawning does not happen because we lack oxygen.',
        exampleVi: 'Trái với quan niệm phổ biến, ngáp không phải vì thiếu oxy.',
      },
      {
        labelVi: 'Khung 2 · So sánh mức độ chính xác',
        patternEn: '[A] plays a much bigger role in [X] than [B].',
        exampleEn: 'Earth’s axial tilt plays a much bigger role in seasons than distance.',
        exampleVi: 'Độ nghiêng trục Trái Đất đóng vai trò lớn hơn nhiều so với khoảng cách.',
      },
      {
        labelVi: 'Khung 3 · Đối chiếu trực tiếp',
        patternEn: 'In contrast to [A], [B] helps us [verb] far more deeply.',
        exampleEn: 'In contrast to routine facts, novelty helps the brain encode memories deeply.',
        exampleVi: 'Trái với thông tin quen thuộc, sự mới lạ giúp não mã hóa ký ức sâu hơn.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Nói 60 giây đính chính một hiểu lầm khoa học thú vị mà bạn vừa đọc (4 mùa, ngáp, hoặc âm thanh).',
      durationSec: 60,
      targetPhrases: ['Contrary to popular belief', 'plays a much bigger role', 'in contrast', 'far'],
    },
    relatedReadings: [
      { id: 'en-sci-season', titleVi: 'Vì sao Trái Đất có bốn mùa?', code: 'SCI-16 · B1' },
      { id: 'en-sci-sound', titleVi: 'Âm thanh truyền đi thế nào — vì sao vũ trụ im lặng?', code: 'SCI-8 · A2' },
    ],
  },
  'en-b1-u8': {
    coreConceptVi:
      'Khung Giải Thích 3 Câu (1. Hook/Đối chiếu → 2. Cơ chế nhân–quả → 3. Kết quả thực tế) giúp người ở trình độ B1 nói trôi chảy 60 giây về bất kỳ hiện tượng nào mà không bị rối câu dài.',
    vietnameseMistakes: [
      {
        wrongEn: 'Most materials must sink, water floats.',
        rightEn: 'Most materials tend to sink; water, in contrast, floats.',
        whyVi: 'Dùng "tend to" để nói xu hướng chung có ngoại lệ và dùng "in contrast" nối hai vế đối lập.',
      },
      {
        wrongEn: 'Let me clear why ice floats.',
        rightEn: 'Let me clarify why ice floats.',
        whyVi: '"Clear" là tính từ; động từ nghĩa là "làm rõ / giải thích sáng tỏ" là "clarify".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Bước 1 — Nêu xu hướng chung & ngoại lệ',
        patternEn: 'Most [items] tend to [A]. [Exception], in contrast, [B].',
        exampleEn: 'Most substances tend to shrink when frozen. Water, in contrast, expands.',
        exampleVi: 'Đa số chất co lại khi đóng băng. Nước, ngược lại, lại giãn nở.',
      },
      {
        labelVi: 'Khung 2 · Bước 2 — Giải thích cơ chế ngắn gọn',
        patternEn: 'Because [mechanism], [subject] becomes [result].',
        exampleEn: 'Because hydrogen bonds form an open lattice, ice becomes lighter than water.',
        exampleVi: 'Vì liên kết hydro tạo mạng tinh thể mở, băng trở nên nhẹ hơn nước.',
      },
      {
        labelVi: 'Khung 3 · Bước 3 — Chốt ý nghĩa đời sống',
        patternEn: 'That is why [practical impact], protecting [outcome].',
        exampleEn: 'That is why ice floats on lakes, protecting fish through freezing winters.',
        exampleVi: 'Đó là lý do băng nổi trên hồ, bảo vệ cá qua mùa đông băng giá.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Áp dụng đúng Khung 3 Câu giải thích trong 60 giây: "Vì sao xà phòng rửa sạch dầu mỡ còn nước thường thì không?"',
      durationSec: 60,
      targetPhrases: ['tend to', 'in contrast', 'clarify', 'That is why'],
    },
    relatedReadings: [
      { id: 'en-sci-ice', titleVi: 'Vì sao nước đá lại nổi trên nước?', code: 'SCI-19 · B1' },
      { id: 'en-sci-soap', titleVi: 'Xà phòng đánh bay dầu mỡ & virus bằng cách nào?', code: 'SCI-18 · B1' },
    ],
  },
  'en-b2-u9': {
    coreConceptVi:
      'Trong văn phong khoa học B2, câu Bị động (Process Passive: is/are + V3) giữ chủ đề chính nằm ở đầu câu ("Melatonin is delayed", "Memories are encoded") giúp mạch đọc khách quan và liền lạc.',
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
      targetPhrases: ['are blocked', 'is reduced', 'receptors', 'is encoded'],
    },
    relatedReadings: [
      { id: 'en-sci-circadian', titleVi: 'Lướt điện thoại nửa đêm đánh lừa đồng hồ sinh học thế nào?', code: 'SCI-25 · B1+' },
      { id: 'en-sci-caffeine-b2', titleVi: 'Chu kỳ bán rã của Caffeine', code: 'SCI-33 · B2' },
    ],
  },
  'en-b2-u10': {
    coreConceptVi:
      'Mệnh đề Quan hệ Rút gọn bỏ "which/that + be" để biến thành cụm V-ing (chủ động: "stars orbiting") hoặc V3 (bị động: "gas trapped"), giúp câu văn B2 súc tích và giữ rõ động từ chính.',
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
      targetPhrases: ['trapped', 'orbiting', 'streaming', 'structure'],
    },
    relatedReadings: [
      { id: 'en-sci-blackhole', titleVi: 'Làm sao quan sát hố đen khi ánh sáng không thoát ra nổi?', code: 'SCI-30 · B2' },
      { id: 'en-sci-aurora', titleVi: 'Điều gì vẽ nên cực quang vùng cực?', code: 'SCI-29 · B2' },
    ],
  },
  'en-b2-u11': {
    coreConceptVi:
      'Ba từ nối B2 cốt lõi giúp tách bạch 3 mối quan hệ tư duy: "whereas" (đối lập song song trong 1 câu), "consequently" (hệ quả tất yếu ở câu mới), và "nevertheless" (nhượng bộ trái kỳ vọng).',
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
      targetPhrases: ['whereas', 'Consequently', 'Nevertheless', 'mitigate'],
    },
    relatedReadings: [
      { id: 'en-sci-earthquake', titleVi: 'Vì sao lớp đá rắn bỗng đứt gãy gây động đất?', code: 'SCI-27 · B2' },
      { id: 'en-sci-biolum', titleVi: 'Đom đóm tạo ra ánh sáng lạnh bằng cách nào?', code: 'SCI-32 · B2' },
    ],
  },
  'en-b2-u12': {
    coreConceptVi:
      'Đỉnh cao B2 là tổng hợp tri thức trong 90 giây: mở đầu bằng sự đánh đổi hoặc đối chiếu (trade-off / whereas), giải thích cơ chế bằng Bị động/Rút gọn, và chốt kết luận đáng tin cậy (credible / consequently).',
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
        patternEn: 'The main trade-off between [A] and [B] is that [A]..., whereas [B]... ',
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
      targetPhrases: ['trade-off', 'whereas', 'credible', 'Nevertheless', 'Consequently'],
    },
    relatedReadings: [
      { id: 'en-sci-memory-b2', titleVi: 'Vì sao tự kiểm tra hiệu quả hơn đọc lại sách 5 lần?', code: 'SCI-34 · B2' },
    ],
  },
};
