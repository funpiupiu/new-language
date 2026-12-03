import { ENGLISH_LECTURE_CLUSTER2 } from './lessonLecturesCluster2';
import { ENGLISH_LECTURE_CLUSTER3 } from './lessonLecturesCluster3';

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
    scenarioBriefVi: {
      settingVi:
        'Cuộc kiểm tra tiến độ giữa Minh (Product Builder) và Anna (Curriculum Lead) về hành trình từ lúc ra mắt bản thử nghiệm tháng 3 đến hiện tại.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: phân biệt việc nào đã chốt ở mốc cụ thể (tháng 3 / hôm qua) và việc nào đã tạo kết quả kéo dài tới hiện tại.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Nhóm của Minh đã làm gì vào ngày hôm qua và đạt kết quả gì tính tới hôm nay?',
      options: [
        'Họ ra mắt bản thử nghiệm đầu tiên vào hôm qua.',
        'Họ hủy toàn bộ lộ trình Tiếng Anh để làm lại từ đầu.',
        'Họ cân nhắc các đánh đổi vào hôm qua và đã chạm cột mốc đầu tiên.',
        'Họ vẫn chưa bắt đầu tinh gọn luồng học tập.',
      ],
      correctIndex: 2,
      explanationVi:
        'Trong câu 3, Minh nói: "we weighed the trade-offs yesterday (Past Simple) and we have already hit our first milestone (Present Perfect)."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'think about the pros and cons heavily',
        naturalEn: 'weigh the trade-offs',
        contextVi: 'Cân nhắc thiệt–hơn giữa các phương án đánh đổi',
        exampleEn: 'Before choosing a framework, we weighed the trade-offs carefully.',
        exampleVi: 'Trước khi chọn công nghệ, chúng tôi đã cân nhắc kỹ các đánh đổi.',
      },
      {
        wrongLiteralEn: 'reach / touch a milestone',
        naturalEn: 'hit a milestone / reach a milestone',
        contextVi: 'Chạm tới một cột mốc quan trọng của dự án',
        exampleEn: 'Our small team has already hit its Q2 milestone ahead of schedule.',
        exampleVi: 'Nhóm nhỏ của chúng tôi đã chạm cột mốc quý 2 sớm hơn kế hoạch.',
      },
      {
        wrongLiteralEn: 'make the workflow more simple',
        naturalEn: 'streamline the workflow / study flow',
        contextVi: 'Tinh gọn quy trình để giảm bước thừa',
        exampleEn: 'Since March, we have streamlined onboarding from seven steps to two.',
        exampleVi: 'Từ tháng 3 đến nay, chúng tôi đã tinh gọn bước làm quen từ 7 bước xuống còn 2.',
      },
      {
        wrongLiteralEn: 'explain clear the structure',
        naturalEn: 'clarify the structure',
        contextVi: 'Làm sáng tỏ cấu trúc để mọi người hiểu thống nhất',
        exampleEn: 'Could you clarify the structure before we publish the guide?',
        exampleVi: 'Bạn có thể làm rõ cấu trúc trước khi chúng ta xuất bản tài liệu không?',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'have streamlined',
        linkedReading: 'həv STREAM-lined',
        ipa: '/həv ˈstriːmlaɪnd/',
        stressGuide: 'Nhấn mạnh STREAM; đọc lướt "have" thành /həv/ hoặc /v/ khi nối sau đại từ (we’ve).',
        tipVi: 'Người bản xứ hiếm khi đọc rõ /hæv/ nặng nề trong câu khẳng định — hãy lướt nhanh "we’ve streamlined".',
      },
      {
        phraseEn: 'weighed the trade-offs',
        linkedReading: 'weid ðə TRADE-offs',
        ipa: '/weɪd ðə ˈtreɪd ɔːfs/',
        stressGuide: 'Trọng âm kép rơi vào TRADE; âm /d/ cuối "weighed" bật nhẹ không đọc thành "weigh-ed" 2 âm tiết.',
        tipVi: 'Đuôi -ed sau nguyên âm dài /eɪ/ chỉ đọc là /d/, tuyệt đối không tách thành 2 âm tiết.',
      },
      {
        phraseEn: 'hit our first milestone',
        linkedReading: 'hi-d‿our first MILE-stone',
        ipa: '/hɪt ˈaʊər fɜːrst ˈmaɪlstoʊn/',
        stressGuide: 'Âm /t/ ở "hit" nối sang "our" thành âm vỗ nhẹ (flap t) trong giọng Mỹ; nhấn âm 1 MILE.',
        tipVi: 'Đọc liền hơi "hit_our" thay vì ngắt cứng sau "hit" sẽ tự nhiên hơn hẳn.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Đóng khung Quá khứ (Past Simple) vs Cây cầu Hiện tại (Present Perfect)',
        summaryVi:
          'Tiếng Việt chỉ dùng một chữ "đã" cho cả hai tình huống, nhưng Tiếng Anh tách làm hai: sự kiện đã đóng nắp ở mốc cũ (Past Simple) và kết quả còn đang tác động ngay bây giờ (Present Perfect).',
        keyPoints: [
          {
            labelVi: 'Past Simple = Mốc thời gian đã đóng lại',
            detailVi: 'Hễ câu có "yesterday, last month, in March, two years ago", cánh cửa quá khứ đã đóng — bắt buộc dùng V2/ed.',
            exampleEn: 'We launched the first prototype in March.',
            exampleVi: 'Chúng tôi ra mắt bản mẫu đầu tiên vào tháng Ba.',
          },
          {
            labelVi: 'Present Perfect = Cây cầu nối tới hiện tại',
            detailVi: 'Dùng với "since, for, already, yet, so far" để nhấn mạnh thành quả còn giá trị tới tận giây phút này.',
            exampleEn: 'Since then, we have streamlined the entire study flow.',
            exampleVi: 'Từ đó đến nay, chúng tôi đã tinh gọn toàn bộ luồng học.',
          },
        ],
        signalContrast: {
          leftTitle: 'Past Simple (Mốc đã đóng)',
          leftItems: ['yesterday / last week', 'in March / in 2024', 'two days ago', 'when I started'],
          rightTitle: 'Present Perfect (Cầu nối hiện tại)',
          rightItems: ['since March / since then', 'for three months', 'already / yet / just', 'so far / recently'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Kết hợp 2 thì trong cùng một câu báo cáo chuyên nghiệp',
        summaryVi:
          'Trong phỏng vấn và báo cáo công việc, câu đắt giá nhất luôn mở bằng Past Simple (điểm xuất phát) rồi chuyển sang Present Perfect (thành quả tích lũy).',
        keyPoints: [
          {
            labelVi: 'Công thức "Bắt đầu → Tích lũy"',
            detailVi: 'Vế 1 neo mốc lịch sử bằng V2, vế 2 nối bằng "and since then" + have/has V3.',
            exampleEn: 'I joined the team last year, and since then I have led four releases.',
            exampleVi: 'Tôi gia nhập nhóm năm ngoái, và từ đó đến nay tôi đã dẫn dắt 4 đợt phát hành.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao não bộ ghi nhớ câu chuyện tiến trình tốt hơn bảng số liệu khô khan?',
        summaryVi:
          'Kết nối ngữ pháp Past Simple → Present Perfect với khoa học nhận thức để nhớ sâu cả tiếng Anh lẫn kiến thức đời sống.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Vì sao khi kể lại hành trình (Trước đây → Đến nay), người nghe nhớ lâu gấp nhiều lần so với liệt kê rời rạc?',
          titleEn: 'Why have humans evolved to remember stories better than isolated facts?',
          passageEn:
            'For tens of thousands of years, humans have passed down survival knowledge through cause-and-effect stories. When you hear a timeline—what happened first and what has changed since then—your brain activates both language and sensory regions at once.',
          passageVi:
            'Hàng chục nghìn năm qua, loài người đã truyền lại tri thức sinh tồn qua các câu chuyện nhân–quả. Khi bạn nghe một trục thời gian — điều gì xảy ra trước và điều gì đã thay đổi từ đó — não bộ kích hoạt đồng thời cả vùng ngôn ngữ lẫn vùng giác quan.',
          takeawayVi:
            'Chú ý cách đoạn khoa học dùng "have passed down" và "has changed since then" để nối lịch sử tiến hóa với não bộ ngày nay!',
        },
      },
    ],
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
      targetPhrases: ['started', 'since then', 'have streamlined', 'have improved', 'milestone'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u2-lc1',
          audioTextEn: 'We launched the first prototype in March, and since then we have streamlined the entire study flow.',
          promptBefore: 'We launched the first prototype in March, and since then we',
          promptAfter: 'the entire study flow.',
          answer: 'have streamlined',
          options: ['streamlined', 'are streamlining', 'have streamlined', 'will streamline'],
          translationVi: 'Chúng tôi ra mắt bản mẫu đầu tiên vào tháng Ba, và từ đó đã tinh gọn toàn bộ luồng học.',
          explanationVi: 'Cụm "since then" báo hiệu cầu nối tới hiện tại → bắt buộc dùng Present Perfect ("have streamlined").',
        },
        {
          id: 'u2-lc2',
          audioTextEn: 'Yes, we weighed the trade-offs yesterday and we have already hit our first milestone.',
          promptBefore: 'Yes, we',
          promptAfter: 'yesterday and we have already hit our first milestone.',
          answer: 'weighed the trade-offs',
          options: ['have weighed the trade-offs', 'weighed the trade-offs', 'weigh the trade-offs', 'were weighing decisions'],
          translationVi: 'Đúng rồi, hôm qua chúng tôi đã cân nhắc các đánh đổi và nay đã chạm cột mốc đầu tiên.',
          explanationVi: 'Có mốc thời gian đã khép lại "yesterday" → dùng Past Simple ("weighed the trade-offs").',
        },
        {
          id: 'u2-lc3',
          audioTextEn: 'Have you clarified the structure for the English track yet?',
          promptBefore: 'Have you',
          promptAfter: 'for the English track yet?',
          answer: 'clarified the structure',
          options: ['clarify the structure', 'clarifying the structure', 'did clarify the structure', 'clarified the structure'],
          translationVi: 'Bạn đã làm rõ cấu trúc cho lộ trình Tiếng Anh chưa?',
          explanationVi: 'Câu hỏi Present Perfect với "yet": Have + S + V3 ("clarified the structure").',
        },
      ],
      errorSpotting: [
        {
          id: 'u2-err1',
          instructionVi: 'Chạm vào cụm bị dùng sai thì khi đã có mốc thời gian cụ thể:',
          segments: ['Our team', 'has launched', 'the beta version', 'last Friday.'],
          errorIndex: 1,
          correctionEn: 'launched',
          fixedSentenceEn: 'Our team launched the beta version last Friday.',
          explanationVi: '"Last Friday" là mốc quá khứ đã kết thúc hoàn toàn → phải dùng Past Simple ("launched"), không dùng "has launched".',
        },
        {
          id: 'u2-err2',
          instructionVi: 'Chạm vào cụm sai thì sau từ khóa "Since January":',
          segments: ['Since January,', 'we', 'streamlined', 'three core modules.'],
          errorIndex: 2,
          correctionEn: 'have streamlined',
          fixedSentenceEn: 'Since January, we have streamlined three core modules.',
          explanationVi: '"Since January" nối từ tháng 1 kéo dài tới hiện tại → bắt buộc dùng Present Perfect ("have streamlined").',
        },
        {
          id: 'u2-err3',
          instructionVi: 'Chạm vào cụm bị dùng sai dạng động từ sau "Have you":',
          segments: ['Have you', 'clarify', 'the timeline', 'with the client yet?'],
          errorIndex: 1,
          correctionEn: 'clarified',
          fixedSentenceEn: 'Have you clarified the timeline with the client yet?',
          explanationVi: 'Sau trợ động từ "Have" trong Hiện tại Hoàn thành luôn dùng phân từ hai V3 ("clarified").',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Past Simple): Nêu thời điểm bạn bắt đầu kỹ năng đó ("I started learning... last year / two years ago").',
          'Câu 2–3 (Present Perfect): Kể những gì bạn đã cải thiện hoặc tinh gọn từ đó tới nay ("Since then, I have streamlined... and have improved...").',
          'Câu 4 (Kết): Chốt bằng cột mốc tự hào nhất bạn đã chạm tới ("Last month I hit my first milestone when...").',
        ],
        modelAnswerEn:
          'I started practicing spoken English seriously last October because I wanted to explain technical ideas clearly. Since then, I have streamlined my daily routine to twenty focused minutes every morning. I have improved my pronunciation by shadowing short dialogues instead of just reading silently. Last week, I hit my first milestone when I led a five-minute update in English without checking my script.',
        modelAnswerVi:
          'Tôi bắt đầu luyện nói Tiếng Anh nghiêm túc từ tháng 10 năm ngoái vì muốn giải thích các ý tưởng kỹ thuật rõ ràng. Từ đó đến nay, tôi đã tinh gọn thói quen hằng ngày xuống 20 phút tập trung mỗi sáng. Tôi đã cải thiện phát âm nhờ nhại theo các đoạn hội thoại ngắn thay vì chỉ đọc thầm. Tuần trước, tôi đã chạm cột mốc đầu tiên khi tự trình bày cập nhật 5 phút bằng Tiếng Anh mà không cần nhìn kịch bản.',
      },
    },
    relatedReadings: [
      { id: 'en-r2-decisions', titleVi: 'Nghệ thuật ra quyết định trong điều kiện bất định', code: 'ESSAY 02' },
      { id: 'en-sci-memory', titleVi: 'Vì sao ta nhớ những điều mới lạ lâu hơn thói quen lặp lại?', code: 'SCI-12 · B1' },
    ],
  },
  'en-b2-u3': {
    coreConceptVi:
      'Tiếng Anh phân tách độ chắc chắn của giả định bằng thì động từ: Type 1 (có thật, khả thi) dùng Hiện tại + will; Type 2 (giả định trái thực tế hoặc đề xuất thận trọng) lùi về Quá khứ + would/could.',
    scenarioBriefVi: {
      settingVi:
        'Buổi rà soát rủi ro phát hành giữa Linh và David trước cột mốc tháng 6: đánh giá kịch bản tốt nhất và phương án dự phòng khi có sự cố.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe xem điều kiện nào để kịp mốc tháng 6, và phương án dự phòng cắt giảm mấy tính năng phụ.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Trong kịch bản xấu nhất bị trễ 3 ngày, Linh đề xuất cách nào để hạn chót vẫn khả thi?',
      options: [
        'Hoãn toàn bộ đợt phát hành sang quý sau.',
        'Cắt bỏ hai tính năng phụ để giữ hạn chót vẫn khả thi.',
        'Yêu cầu kỹ sư tăng ca cuối tuần để làm hết.',
        'Bỏ qua bước kiểm thử tích hợp API.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 3, Linh nói: "If we cut two secondary features, the deadline would remain feasible even with a three-day delay."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'make the risk smaller',
        naturalEn: 'mitigate the risk',
        contextVi: 'Giảm thiểu rủi ro một cách chủ động, có kế hoạch',
        exampleEn: 'Automated tests help us mitigate the risk of breaking production.',
        exampleVi: 'Kiểm thử tự động giúp chúng ta giảm thiểu rủi ro làm hỏng bản chính thức.',
      },
      {
        wrongLiteralEn: 'a backup plan when bad things happen',
        naturalEn: 'a contingency plan',
        contextVi: 'Phương án dự phòng chuẩn bị sẵn cho tình huống xấu',
        exampleEn: 'Always prepare a contingency plan before a high-stakes presentation.',
        exampleVi: 'Luôn chuẩn bị phương án dự phòng trước buổi thuyết trình quan trọng.',
      },
      {
        wrongLiteralEn: 'the deadline is possible to do',
        naturalEn: 'the deadline remains feasible',
        contextVi: 'Hạn chót vẫn khả thi về mặt thực tế',
        exampleEn: 'With a focused scope, the Friday deadline remains feasible.',
        exampleVi: 'Với phạm vi gọn gàng, hạn chót thứ Sáu vẫn hoàn toàn khả thi.',
      },
      {
        wrongLiteralEn: 'guess too low about bugs',
        naturalEn: 'underestimate integration bugs',
        contextVi: 'Đánh giá thấp mức độ phức tạp của lỗi tích hợp',
        exampleEn: 'Teams often underestimate how long integration bugs take to trace.',
        exampleVi: 'Các nhóm thường đánh giá thấp thời gian cần để truy vết lỗi tích hợp.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'remain feasible',
        linkedReading: 'ri-MAIN FEE-zə-bəl',
        ipa: '/rɪˈmeɪn ˈfiːzəbl/',
        stressGuide: 'Nhấn âm 1 của FEA-sible (/ˈfiː/), không đọc thành /ˈfiːsɪbəl/ với âm /s/ vô thanh.',
        tipVi: 'Chữ "s" trong "feasible" phát âm hữu thanh là /z/ (/ˈfiːzəbl/).',
      },
      {
        phraseEn: 'mitigate the risk',
        linkedReading: 'MI-ti-gate ðə risk',
        ipa: '/ˈmɪtɪɡeɪt ðə rɪsk/',
        stressGuide: 'Nhấn âm 1 MI; đuôi -ate trong động từ đọc rõ nguyên âm đôi /eɪt/.',
        tipVi: 'Phân biệt động từ -ate (/eɪt/: mitigate, estimate) với tính từ -ate (/ət/: accurate).',
      },
      {
        phraseEn: 'contingency plan',
        linkedReading: 'kən-TIN-jən-si plan',
        ipa: '/kənˈtɪndʒənsi plæn/',
        stressGuide: 'Nhấn âm 2 TIN; âm đầu "con-" lướt nhẹ thành /kən/ chứ không đọc /kɒn/ nặng.',
        tipVi: 'Nhịp 4 âm tiết nhẹ–MẠNH–nhẹ–nhẹ: kən-TIN-jən-si.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Thước đo Thực tế: Conditional Type 1 vs Type 2',
        summaryVi:
          'Sự khác nhau giữa "will" và "would" không phải là thời gian quá khứ, mà là "độ tin cậy vào khả năng xảy ra" trong tâm trí người nói.',
        keyPoints: [
          {
            labelVi: 'Type 1 (Thực tế, khả năng cao)',
            detailVi: 'If / Assuming + Present Simple → will / can + V. Dùng cho kế hoạch chính thức.',
            exampleEn: 'Assuming that the core API stays stable, we will hit our June milestone.',
            exampleVi: 'Giả sử API lõi giữ ổn định, ta sẽ kịp cột mốc tháng Sáu.',
          },
          {
            labelVi: 'Type 2 (Giả định thận trọng / kịch bản dự phòng)',
            detailVi: 'If + Past Simple → would / could + V. Dùng khi bàn kịch bản xấu nhất hoặc đề xuất mềm mỏng.',
            exampleEn: 'If we cut two secondary features, the deadline would remain feasible.',
            exampleVi: 'Nếu ta cắt hai tính năng phụ, hạn chót sẽ vẫn khả thi.',
          },
        ],
        signalContrast: {
          leftTitle: 'Điều kiện loại 1 · Kế hoạch thật',
          leftItems: ['If + Hiện tại Đơn', 'will / can + V', 'Assuming that + Hiện tại', 'Tự tin cao (>60%)'],
          rightTitle: 'Điều kiện loại 2 · Dự phòng / Trái thực tế',
          rightItems: ['If + Quá khứ Đơn', 'would / could + V', 'If I were you...', 'Kịch bản giả sử / nói giảm nhẹ'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Nghệ thuật Hedging (Nói giảm nhẹ có kiểm soát)',
        summaryVi:
          'Thay vì nói cực đoan "Teams always underestimate bugs", người bản xứ dùng "tend to" và "would" để câu nói khách quan và thuyết phục hơn.',
        keyPoints: [
          {
            labelVi: 'Dùng "tend to" thay cho "always"',
            detailVi: 'Giữ tính khoa học, tránh bị bắt bẻ ngoại lệ khi thảo luận rủi ro.',
            exampleEn: 'Teams tend to underestimate integration bugs.',
            exampleVi: 'Các nhóm thường có xu hướng đánh giá thấp lỗi tích hợp.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao con người luôn lạc quan quá mức khi ước lượng thời gian (Planning Fallacy)?',
        summaryVi:
          'Hiểu hiệu ứng tâm lý đứng sau cụm "underestimate" giúp bạn áp dụng ngay câu điều kiện vào quản trị công việc và đời sống.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Vì sao dù đã trễ hạn nhiều lần, não chúng ta vẫn tiếp tục ước lượng thời gian quá ngắn cho dự án mới?',
          titleEn: 'Why do humans consistently underestimate how long tasks will take?',
          passageEn:
            'Psychologists call this the planning fallacy. When we imagine a future project, our brain simulates the best-case scenario and ignores unexpected friction. If teams reviewed past timelines first, their estimates would become far more realistic.',
          passageVi:
            'Các nhà tâm lý học gọi đây là ngụy biện lập kế hoạch. Khi tưởng tượng một dự án tương lai, não ta mô phỏng kịch bản đẹp nhất và bỏ qua các trục trặc bất ngờ. Nếu các nhóm xem lại mốc thời gian quá khứ trước, ước lượng của họ sẽ thực tế hơn nhiều.',
          takeawayVi:
            'Chú ý câu điều kiện Type 2 cuối đoạn: "If teams reviewed... their estimates would become..." — một đề xuất giả định sắc bén chuẩn B2!',
        },
      },
    ],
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
      targetPhrases: ['If I had', 'would', 'feasible', 'mitigate', 'contingency plan'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u3-lc1',
          audioTextEn: 'Assuming that the core API stays stable, we will hit our June milestone on time.',
          promptBefore: 'Assuming that the core API',
          promptAfter: ', we will hit our June milestone on time.',
          answer: 'stays stable',
          options: ['will stay stable', 'stayed stable', 'stays stable', 'is staying stable'],
          translationVi: 'Giả sử API lõi giữ ổn định, chúng ta sẽ chạm cột mốc tháng Sáu đúng hạn.',
          explanationVi: 'Mệnh đề điều kiện Type 1 sau "Assuming that" dùng Hiện tại Đơn ("stays stable"), không dùng "will".',
        },
        {
          id: 'u3-lc2',
          audioTextEn: 'Still, teams tend to underestimate integration bugs. What is our worst-case scenario?',
          promptBefore: 'Still, teams',
          promptAfter: 'integration bugs. What is our worst-case scenario?',
          answer: 'tend to underestimate',
          options: ['tend to underestimate', 'always underestimating', 'are underestimating', 'tended to estimate'],
          translationVi: 'Tuy vậy, các nhóm thường đánh giá thấp lỗi tích hợp. Kịch bản xấu nhất của ta là gì?',
          explanationVi: 'Cụm hedging "tend to + V" diễn đạt xu hướng chung một cách khách quan.',
        },
        {
          id: 'u3-lc3',
          audioTextEn: 'That contingency plan would mitigate the risk without burning out the engineers.',
          promptBefore: 'That contingency plan would',
          promptAfter: 'without burning out the engineers.',
          answer: 'mitigate the risk',
          options: ['smaller the risk', 'mitigate the risk', 'mitigating the risk', 'make risk down'],
          translationVi: 'Phương án dự phòng đó sẽ giảm thiểu rủi ro mà không làm kiệt sức đội kỹ sư.',
          explanationVi: 'Sau "would" dùng động từ nguyên mẫu + collocation chuẩn "mitigate the risk".',
        },
      ],
      errorSpotting: [
        {
          id: 'u3-err1',
          instructionVi: 'Chạm vào cụm bị dùng thừa "will" trong mệnh đề điều kiện If:',
          segments: ['If we', 'will simplify', 'the onboarding screen,', 'more users will finish.'],
          errorIndex: 1,
          correctionEn: 'simplify',
          fixedSentenceEn: 'If we simplify the onboarding screen, more users will finish.',
          explanationVi: 'Trong mệnh đề "If" loại 1 tuyệt đối không dùng "will" — chỉ dùng Hiện tại Đơn ("simplify").',
        },
        {
          id: 'u3-err2',
          instructionVi: 'Chạm vào cụm bị sai dạng động từ trong giả định Type 2:',
          segments: ['If I', 'am', 'in your shoes,', 'I would build a contingency plan first.'],
          errorIndex: 1,
          correctionEn: 'were',
          fixedSentenceEn: 'If I were in your shoes, I would build a contingency plan first.',
          explanationVi: 'Câu điều kiện loại 2 giả định trái thực tế dùng "were" cho mọi ngôi ("If I were...").',
        },
        {
          id: 'u3-err3',
          instructionVi: 'Chạm vào cụm dùng sai cặp thì giữa mệnh đề If và mệnh đề chính:',
          segments: ['If we cut', 'two extra charts,', 'the deadline', 'will remained feasible.'],
          errorIndex: 3,
          correctionEn: 'would remain feasible',
          fixedSentenceEn: 'If we cut two extra charts, the deadline would remain feasible.',
          explanationVi: 'Sau "would" (hoặc "will") phải là động từ nguyên mẫu "remain", không chia quá khứ "remained".',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Type 2 mở đầu): Giả định có thêm 1 giờ rảnh ("If I had one extra hour every day, I would divide it into...").',
          'Câu 2 (Chi tiết thực tế): Nêu rõ lịch khả thi ("That schedule would remain feasible even on busy workdays because...").',
          'Câu 3 (Dự phòng): Thêm kế hoạch dự phòng để giảm rủi ro bỏ cuộc ("I would also keep a 10-minute contingency plan to mitigate the risk of skipping a day").',
        ],
        modelAnswerEn:
          'If I had one extra hour every day, I would spend thirty minutes listening to science podcasts and thirty minutes practicing speaking aloud. That routine would remain feasible even during hectic weeks because it requires no heavy setup. I would also keep a simple contingency plan: if I ever got stuck in traffic, I would switch to ten minutes of audio shadowing to mitigate the risk of breaking my streak.',
        modelAnswerVi:
          'Nếu tôi có thêm một giờ rảnh mỗi ngày, tôi sẽ dành 30 phút nghe podcast khoa học và 30 phút luyện nói thành tiếng. Thói quen đó sẽ vẫn khả thi ngay cả trong những tuần bận rộn vì không cần chuẩn bị cầu kỳ. Tôi cũng sẽ giữ một phương án dự phòng đơn giản: nếu lỡ bị kẹt xe, tôi sẽ chuyển sang 10 phút nghe nhại để giảm thiểu rủi ro đứt chuỗi học.',
      },
    },
    relatedReadings: [
      { id: 'en-r2-decisions', titleVi: 'Nghệ thuật ra quyết định trong điều kiện bất định', code: 'ESSAY 02' },
      { id: 'en-r3-feedback', titleVi: 'Phản biện thẳng thắn mà vẫn giữ thiện chí', code: 'ESSAY 03' },
    ],
  },
  'en-b2-u4': {
    coreConceptVi:
      'Người đạt trình độ B2+ không bác bỏ thẳng thừng ("You are wrong") mà dùng công thức 2 bước: Công nhận giá trị đối phương ("see real merit", "valid point") rồi mới đặt điều kiện lưu ý ("with one caveat", "nevertheless").',
    scenarioBriefVi: {
      settingVi:
        'Cuộc tranh luận thiết kế giữa Anna và Minh: giữ giao diện tối giản cho người mới hay bổ sung bài tập âm thanh và ngữ pháp chuyên sâu cho người học nâng cao.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe xem Anna đồng ý bổ sung tính năng mới với ĐÚNG MỘT điều kiện lưu ý (caveat) nào.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Điều kiện lưu ý (caveat) duy nhất mà Anna đặt ra khi thêm bài tập âm thanh và ngữ pháp sâu là gì?',
      options: [
        'Chỉ mở tính năng đó cho người học trình độ C2.',
        'Thu phí riêng cho các bài tập âm thanh.',
        'Mọi tính năng mới đều phải giữ nguyên bố cục tĩnh lặng, không gây rối mắt.',
        'Loại bỏ phần luyện đọc để nhường chỗ cho bài tập ngữ pháp.',
      ],
      correctIndex: 2,
      explanationVi:
        'Trong câu 3, Anna nói: "I see real merit in adding them, with one caveat: every new feature must preserve our quiet layout."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'your point is right',
        naturalEn: 'You raise a valid point.',
        contextVi: 'Công nhận lập luận có cơ sở của đối phương trước khi phản biện',
        exampleEn: 'You raise a valid point about mobile speed; let us benchmark it today.',
        exampleVi: 'Bạn nêu điểm rất xác đáng về tốc độ trên điện thoại; hôm nay ta hãy đo thử.',
      },
      {
        wrongLiteralEn: 'I see good things in this idea',
        naturalEn: 'I see real merit in this proposal.',
        contextVi: 'Thừa nhận giá trị thực chất của một đề xuất một cách trang nhã',
        exampleEn: 'I see real merit in shorter sprints, provided we protect testing time.',
        exampleVi: 'Tôi thấy các đợt chạy nước rút ngắn rất có giá trị, miễn là ta bảo vệ thời gian kiểm thử.',
      },
      {
        wrongLiteralEn: 'but there is one small warning',
        naturalEn: 'with one caveat',
        contextVi: 'Đặt một điều kiện lưu ý/giới hạn rõ ràng cho sự đồng thuận',
        exampleEn: 'We can approve the launch, with one caveat regarding offline support.',
        exampleVi: 'Ta có thể duyệt ra mắt, với một lưu ý về hỗ trợ ngoại tuyến.',
      },
      {
        wrongLiteralEn: 'the best thing without doubt',
        naturalEn: 'arguably the strongest advantage',
        contextVi: 'Nói giảm nhẹ (hedging) khi đưa ra nhận định mạnh mà không nghe áp đặt',
        exampleEn: 'Clarity is arguably the strongest advantage of an editorial layout.',
        exampleVi: 'Sự sáng rõ có thể coi là lợi thế mạnh nhất của bố cục biên tập.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'with one caveat',
        linkedReading: 'wɪð wʌn KA-vi-æt',
        ipa: '/wɪð wʌn ˈkæviæt/',
        stressGuide: '3 âm tiết, nhấn mạnh âm 1 KA (/ˈkæ/), không đọc gọn thành 2 âm tiết "ca-veat".',
        tipVi: 'Từ gốc Latin cực sang trong môi trường quốc tế: ˈkæ-vi-æt.',
      },
      {
        phraseEn: 'nevertheless',
        linkedReading: 'ne-vər-ðə-LESS',
        ipa: '/ˌnevərðəˈles/',
        stressGuide: 'Trọng âm chính rơi vào âm cuối LESS; giữ nhịp 4 âm tiết đều rồi nhấn mạnh cuối.',
        tipVi: 'Luôn nghỉ nhẹ nửa nhịp sau "Nevertheless," để tạo sức nặng cho vế phản biện phía sau.',
      },
      {
        phraseEn: 'arguably the strongest',
        linkedReading: 'AR-gyu-ə-bli ðə STRON-gəst',
        ipa: '/ˈɑːrɡjuəbli ðə ˈstrɒŋɡəst/',
        stressGuide: 'Nhấn âm 1 AR; lướt nhanh cụm giữa "-gyu-ə-bli".',
        tipVi: 'Dùng giọng hơi trầm xuống ở "arguably" để tạo sắc thái điềm tĩnh, khách quan.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Công thức Phản biện 2 Bước (Agree → Pivot) chuẩn B2+',
        summaryVi:
          'Sự khác biệt lớn nhất giữa B1 và B2+ khi tranh luận là khả năng giữ thiện chí: thừa nhận phần đúng của đối phương trước, rồi mới bẻ lái sang góc nhìn của mình.',
        keyPoints: [
          {
            labelVi: 'Bước 1 · Ghi nhận (Validate)',
            detailVi: 'Dùng "You raise a valid point" hoặc "I see real merit in..." để hạ rào chắn phòng thủ của người nghe.',
            exampleEn: 'You raise a valid point about advanced grammar drills.',
            exampleVi: 'Bạn nêu một điểm rất xác đáng về bài tập ngữ pháp nâng cao.',
          },
          {
            labelVi: 'Bước 2 · Đặt điều kiện hoặc Nhượng bộ (Pivot)',
            detailVi: 'Nối bằng "Nevertheless," hoặc "with one caveat:" để đưa ra lập luận bảo vệ trọng tâm của bạn.',
            exampleEn: 'Nevertheless, every new feature must preserve our quiet layout.',
            exampleVi: 'Dẫu vậy, mọi tính năng mới phải giữ nguyên bố cục tĩnh lặng của chúng ta.',
          },
        ],
        signalContrast: {
          leftTitle: 'Phản biện thô (dễ gây căng thẳng)',
          leftItems: ['You are wrong.', 'No, that will never work.', 'I totally disagree.', 'But it is too messy.'],
          rightTitle: 'Phản biện sắc bén (B2+ Diplomatic)',
          rightItems: ['You raise a valid point.', 'I see real merit in..., with one caveat:', 'Nevertheless, ...', 'In contrast, ...'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Chống lỗi Comma Splice với "Nevertheless / However"',
        summaryVi:
          'Rất nhiều người học viết "It is fast, however, it is risky" — đây là lỗi dấu câu kinh điển trong tiếng Anh học thuật và email công việc.',
        keyPoints: [
          {
            labelVi: 'Dấu chấm (.) hoặc Chấm phẩy (;) trước Nevertheless',
            detailVi: '"Nevertheless" là trạng từ liên kết, không phải liên từ như "but" — phải tách 2 mệnh đề bằng dấu chấm hoặc chấm phẩy.',
            exampleEn: 'The design is minimal; nevertheless, it packs deep linguistic tools.',
            exampleVi: 'Thiết kế tối giản; dẫu vậy, nó vẫn chứa đầy đủ công cụ ngôn ngữ chuyên sâu.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao tranh luận trực diện dễ kích hoạt phản ứng phòng vệ của não (Backfire Effect)?',
        summaryVi:
          'Khoa học thần kinh giải thích lý do công thức "You raise a valid point → Nevertheless" hiệu quả gấp bội khi thuyết phục.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Vì sao khi ai đó nói "Bạn sai rồi", não ta lập tức khép lại thay vì lắng nghe lý lẽ?',
          titleEn: 'Why does direct criticism trigger a defensive brain response?',
          passageEn:
            'Brain imaging shows that blunt disagreement activates the amygdala, the same region involved in physical threats. In contrast, when a speaker first acknowledges a valid point, emotional resistance drops sharply; nevertheless, the core critique still lands clearly.',
          passageVi:
            'Chụp cộng hưởng từ não cho thấy sự bác bỏ thẳng thừng kích hoạt hạch hạnh nhân — cùng vùng xử lý mối đe dọa thể chất. Ngược lại, khi người nói công nhận một điểm xác đáng trước, sức kháng cự cảm xúc giảm mạnh; dẫu vậy, luận điểm phản biện cốt lõi vẫn đi trúng đích.',
          takeawayVi:
            'Để ý cặp từ nối B2 "In contrast" và "; nevertheless," nối mạch lập luận khoa học cực kỳ tự nhiên!',
        },
      },
    ],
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
      targetPhrases: ['see real merit', 'valid point', 'with one caveat', 'Nevertheless', 'arguably'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u4-lc1',
          audioTextEn: 'Clarity is arguably the strongest advantage of our design. In contrast, most apps overload new learners.',
          promptBefore: 'Clarity is',
          promptAfter: 'of our design. In contrast, most apps overload new learners.',
          answer: 'arguably the strongest advantage',
          options: ['surely the best thing', 'arguably the strongest advantage', 'most strong advantage', 'arguably stronger benefit'],
          translationVi: 'Sự sáng rõ có thể coi là lợi thế mạnh nhất của thiết kế này. Ngược lại, đa số app làm người mới bị quá tải.',
          explanationVi: 'Cụm hedging "arguably the strongest advantage" thể hiện nhận định sắc sảo nhưng khách quan.',
        },
        {
          id: 'u4-lc2',
          audioTextEn: 'You raise a valid point. Nevertheless, advanced learners still expect deeper audio and grammar drills.',
          promptBefore: 'You',
          promptAfter: '. Nevertheless, advanced learners still expect deeper audio and grammar drills.',
          answer: 'raise a valid point',
          options: ['make a right talk', 'give a true idea', 'raise a valid point', 'speak a valid point'],
          translationVi: 'Bạn nêu một điểm rất xác đáng. Dẫu vậy, người học nâng cao vẫn mong đợi bài luyện nghe và ngữ pháp sâu hơn.',
          explanationVi: 'Collocation chuẩn: "raise a valid point" (nêu ra một luận điểm xác đáng).',
        },
        {
          id: 'u4-lc3',
          audioTextEn: 'I see real merit in adding them, with one caveat: every new feature must preserve our quiet layout.',
          promptBefore: 'I see real merit in adding them,',
          promptAfter: ': every new feature must preserve our quiet layout.',
          answer: 'with one caveat',
          options: ['with one warning', 'for one condition', 'by one limit', 'with one caveat'],
          translationVi: 'Tôi thấy việc thêm chúng rất có giá trị, với một lưu ý: mọi tính năng mới phải giữ bố cục tĩnh lặng.',
          explanationVi: '"With one caveat" là cụm chuẩn B2/C1 để đặt một điều kiện lưu ý đi kèm.',
        },
      ],
      errorSpotting: [
        {
          id: 'u4-err1',
          instructionVi: 'Chạm vào chỗ mắc lỗi dấu câu (comma splice) trước từ nối "nevertheless":',
          segments: ['The proposal is bold', ', nevertheless,', 'we still need', 'clear budget limits.'],
          errorIndex: 1,
          correctionEn: '; nevertheless,',
          fixedSentenceEn: 'The proposal is bold; nevertheless, we still need clear budget limits.',
          explanationVi: 'Trước "nevertheless" phải dùng dấu chấm (.) hoặc dấu chấm phẩy (;), không được chỉ dùng dấu phẩy.',
        },
        {
          id: 'u4-err2',
          instructionVi: 'Chạm vào cụm bị dịch từng chữ thiếu tự nhiên khi công nhận ý kiến đối phương:',
          segments: ['You', 'speak a valid point', 'about user fatigue,', 'especially on mobile.'],
          errorIndex: 1,
          correctionEn: 'raise a valid point',
          fixedSentenceEn: 'You raise a valid point about user fatigue, especially on mobile.',
          explanationVi: 'Người bản xứ dùng "raise a valid point" hoặc "make a valid point", không dùng "speak a point".',
        },
        {
          id: 'u4-err3',
          instructionVi: 'Chạm vào giới từ bị dùng sai sau cụm "see real merit":',
          segments: ['I see real merit', 'to', 'adding short quizzes,', 'with one caveat.'],
          errorIndex: 1,
          correctionEn: 'in',
          fixedSentenceEn: 'I see real merit in adding short quizzes, with one caveat.',
          explanationVi: 'Cấu trúc chuẩn là "see merit IN + V-ing / Noun" (thấy giá trị trong việc gì).',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Ghi nhận): Thừa nhận mặt tích cực của việc giảm áp lực ("You raise a valid point about exam stress...").',
          'Câu 2 (Phản biện nhượng bộ): Bẻ lái bằng "Nevertheless," — nêu vai trò của tự kiểm tra chủ động trong ghi nhớ ("Nevertheless, short low-stakes checks are arguably the fastest way to spot blind spots").',
          'Câu 3 (Đề xuất cân bằng): Chốt bằng "I see real merit in..., with one caveat:" để đưa giải pháp hài hòa.',
        ],
        modelAnswerEn:
          'You raise a valid point about how heavy exams can create unnecessary anxiety. Nevertheless, removing periodic checks completely would arguably hurt long-term retention, because testing ourselves is how we discover what we truly remember. I see real merit in redesigning tests to feel lighter, with one caveat: learners should still get regular, low-pressure feedback every few units.',
        modelAnswerVi:
          'Bạn nêu một điểm rất xác đáng về việc các kỳ thi nặng nề dễ tạo ra lo âu không cần thiết. Dẫu vậy, bỏ hoàn toàn bài kiểm tra định kỳ có thể sẽ làm hại trí nhớ dài hạn, vì tự kiểm tra chính là cách ta phát hiện mình thực sự nhớ được gì. Tôi thấy việc thiết kế lại bài kiểm tra cho nhẹ nhàng hơn rất có giá trị, với một lưu ý: người học vẫn cần nhận phản hồi định kỳ ít áp lực sau mỗi vài bài học.',
      },
    },
    relatedReadings: [
      { id: 'en-r3-feedback', titleVi: 'Phản biện thẳng thắn mà vẫn giữ thiện chí', code: 'ESSAY 03' },
      { id: 'en-r2-decisions', titleVi: 'Nghệ thuật ra quyết định trong điều kiện bất định', code: 'ESSAY 02' },
    ],
  },
  ...ENGLISH_LECTURE_CLUSTER2,
  ...ENGLISH_LECTURE_CLUSTER3,
};
