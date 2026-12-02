export interface ExamMcqQuestion {
  id: string;
  unitId: string;
  unitLabel: string;
  relatedVocabId?: string;
  promptVi: string;
  stimulusEn?: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface ExamSpeakingRubricItem {
  id: string;
  labelVi: string;
  detailVi: string;
}

export interface EnglishCheckpointExam {
  id: string;
  code: string;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  coveredUnits: string[];
  estimatedMinutes: number;
  passThresholdPercent: number;
  listening: {
    contextVi: string;
    scriptLines: Array<{ speaker: string; text: string }>;
    fullTranscript: string;
    questions: ExamMcqQuestion[];
  };
  reading: {
    titleEn: string;
    titleVi: string;
    paragraphs: string[];
    questions: ExamMcqQuestion[];
  };
  useOfEnglish: {
    introVi: string;
    questions: ExamMcqQuestion[];
  };
  speaking: {
    scenarioVi: string;
    durationSec: number;
    targetPhrases: string[];
    modelAnswerEn: string;
    modelAnswerVi: string;
    rubric: ExamSpeakingRubricItem[];
  };
}

export const ENGLISH_CHECKPOINT_EXAM_1: EnglishCheckpointExam = {
  id: 'en-checkpoint-1',
  code: 'CHECKPOINT EXAM #1 · UNIT 01–04',
  titleVi: 'Bài Thi Tổng Hợp Chặng A2 → B2',
  titleEn: 'Module 1 Synthesis: Listening, Reading, Collocations & Speaking',
  subtitleVi:
    'Bài thi dài ôn xuyên suốt toàn bộ kiến thức của Unit 01 đến Unit 04 — đánh giá thực chất 4 năng lực và chỉ rõ lỗ hổng cần vá.',
  coveredUnits: ['Unit 01', 'Unit 02', 'Unit 03', 'Unit 04'],
  estimatedMinutes: 15,
  passThresholdPercent: 80,
  listening: {
    contextVi:
      'Nghe một đoạn trao đổi công việc giữa Minh (Product Lead) và Sarah (Operations) về kế hoạch phát hành quý tới. Lời thoại được ẩn trong lúc làm bài — bạn có thể nghe lại tối đa bao nhiêu lần tùy thích.',
    scriptLines: [
      {
        speaker: 'MINH',
        text: 'We launched the mobile update in April, and since then we have streamlined onboarding by forty percent.',
      },
      {
        speaker: 'SARAH',
        text: 'That is a strong milestone. Nevertheless, support teams still tend to underestimate how many users need offline audio.',
      },
      {
        speaker: 'MINH',
        text: 'You raise a valid point. If we cut two minor dashboard charts, adding offline packs would become feasible before July.',
      },
      {
        speaker: 'SARAH',
        text: 'I see real merit in that trade-off, with one caveat: we should prepare a contingency plan in case storage limits trigger errors.',
      },
    ],
    fullTranscript:
      'We launched the mobile update in April, and since then we have streamlined onboarding by forty percent. That is a strong milestone. Nevertheless, support teams still tend to underestimate how many users need offline audio. You raise a valid point. If we cut two minor dashboard charts, adding offline packs would become feasible before July. I see real merit in that trade-off, with one caveat: we should prepare a contingency plan in case storage limits trigger errors.',
    questions: [
      {
        id: 'ex1-l1',
        unitId: 'en-b1-u2',
        unitLabel: 'Unit 02 · Trục thời gian',
        relatedVocabId: 'en_streamline',
        promptVi: 'Kể từ sau bản cập nhật tháng Tư, đội của Minh đã đạt được kết quả gì còn tiếp diễn đến hiện tại?',
        options: [
          'Tinh gọn quy trình onboarding giảm 40% ma sát',
          'Cắt giảm 40% nhân sự hỗ trợ khách hàng',
          'Hoãn kế hoạch phát hành sang năm sau',
          'Tăng thêm 40% biểu đồ trên bảng điều khiển',
        ],
        correctIndex: 0,
        explanationVi:
          'Minh dùng Present Perfect ("since then we have streamlined onboarding by forty percent") để nhấn mạnh kết quả kéo dài tới hiện tại.',
      },
      {
        id: 'ex1-l2',
        unitId: 'en-b2-u3',
        unitLabel: 'Unit 03 · Hedging',
        relatedVocabId: 'en_tend_to',
        promptVi: 'Sarah nêu nhận xét gì về nhóm hỗ trợ (support teams)?',
        options: [
          'Họ thường có xu hướng đánh giá thấp nhu cầu dùng âm thanh ngoại tuyến',
          'Họ từ chối trả lời yêu cầu của người dùng di động',
          'Họ muốn xóa toàn bộ tính năng phát âm',
          'Họ đã hoàn thành gói âm thanh ngoại tuyến từ tháng Tư',
        ],
        correctIndex: 0,
        explanationVi:
          'Sarah dùng động từ giảm nhẹ "tend to underestimate" (thường có xu hướng đánh giá thấp) để nhận xét khách quan.',
      },
      {
        id: 'ex1-l3',
        unitId: 'en-b2-u3',
        unitLabel: 'Unit 03 · Điều kiện',
        relatedVocabId: 'en_feasible',
        promptVi: 'Theo Minh, điều kiện nào giúp việc bổ sung gói ngoại tuyến trở nên khả thi trước tháng Bảy?',
        options: [
          'Cắt bỏ hai biểu đồ phụ trên dashboard',
          'Tuyển thêm gấp đôi kỹ sư trong tuần này',
          'Bỏ qua toàn bộ bước kiểm thử người dùng',
          'Tăng giá gói dịch vụ lên gấp đôi',
        ],
        correctIndex: 0,
        explanationVi:
          'Câu điều kiện loại 2 ("If we cut two minor dashboard charts, adding offline packs would become feasible") mô phỏng phương án đánh đổi.',
      },
      {
        id: 'ex1-l4',
        unitId: 'en-b2-u4',
        unitLabel: 'Unit 04 · Phản biện lịch sự',
        relatedVocabId: 'en_caveat',
        promptVi: 'Điều kiện lưu ý ("caveat") mà Sarah đặt ra khi ủng hộ phương án của Minh là gì?',
        options: [
          'Cần chuẩn bị sẵn phương án dự phòng phòng trường hợp chạm giới hạn bộ nhớ',
          'Phải giữ lại toàn bộ biểu đồ dashboard bằng mọi giá',
          'Không được ra mắt bất kỳ tính năng mới nào trong tháng Bảy',
          'Phải chuyển toàn bộ giao diện sang chế độ tối',
        ],
        correctIndex: 0,
        explanationVi:
          'Sarah dùng công thức phản biện 2 bước: "I see real merit in that trade-off, with one caveat: we should prepare a contingency plan...".',
      },
    ],
  },
  reading: {
    titleEn: 'The Discipline of Reversible Decisions',
    titleVi: 'Kỷ luật của những quyết định có thể đảo ngược',
    paragraphs: [
      'Most professionals treat every workplace choice with the same heavy caution. As a result, they spend weeks debating minor design tweaks and struggle to reach a consensus. In contrast, experienced leaders separate permanent bets from reversible decisions.',
      'When a choice is reversible, speed is arguably more valuable than perfection. Assuming that the team has clarified its core goal, shipping a clean prototype early gives everyone a fresh perspective based on real feedback rather than guesswork.',
      'Nevertheless, moving quickly does not mean acting carelessly. Teams still pay close attention to obvious risks and prepare a concise contingency plan. Over the past decade, organizations that have streamlined this two-speed decision model have consistently outperformed slower rivals.',
    ],
    questions: [
      {
        id: 'ex1-r1',
        unitId: 'en-b2-u4',
        unitLabel: 'Unit 04 · Discourse Markers',
        relatedVocabId: 'en_in_contrast',
        promptVi: 'Tác giả dùng cụm "In contrast" ở đoạn 1 để đối lập hai nhóm người nào?',
        options: [
          'Người thận trọng quá mức với mọi lựa chọn vs Lãnh đạo dày dặn biết phân tách loại quyết định',
          'Nhân sự làm việc từ xa vs Nhân sự làm việc tại văn phòng',
          'Người thích viết tài liệu dài vs Người chỉ thích họp trực tiếp',
          'Công ty khởi nghiệp nhỏ vs Tập đoàn truyền thống',
        ],
        correctIndex: 0,
        explanationVi:
          '"In contrast" đặt hai tư duy đối lập cạnh nhau: tranh luận hàng tuần cho chỉnh sửa nhỏ vs tách bạch quyết định đảo ngược được và không đảo ngược được.',
      },
      {
        id: 'ex1-r2',
        unitId: 'en-b2-u4',
        unitLabel: 'Unit 04 · Hedging',
        relatedVocabId: 'en_arguably',
        promptVi: 'Trong đoạn 2, tại sao tác giả viết "speed is arguably more valuable than perfection"?',
        options: [
          'Để khẳng định có cơ sở vững về giá trị của tốc độ một cách khách quan, chừng mực',
          'Để phủ nhận rằng tốc độ không quan trọng trong công việc',
          'Để nói rằng sự hoàn hảo luôn tốt hơn tốc độ trong mọi tình huống',
          'Để thể hiện tác giả không chắc chắn mình đang nói gì',
        ],
        correctIndex: 0,
        explanationVi:
          '"Arguably" giúp lập luận sắc bén nhưng tránh giọng điệu cực đoan tuyệt đối.',
      },
      {
        id: 'ex1-r3',
        unitId: 'en-b1-u1',
        unitLabel: 'Unit 01 · Collocations & Gốc từ',
        relatedVocabId: 'en_perspective',
        promptVi: 'Việc ra mắt bản mẫu gọn sớm mang lại lợi ích trực tiếp gì theo đoạn 2?',
        options: [
          'Mang lại góc nhìn mới dựa trên phản hồi thực tế thay vì suy đoán',
          'Loại bỏ hoàn toàn nhu cầu lập kế hoạch dự phòng',
          'Giảm số lượng thành viên cần tham gia dự án',
          'Giúp tránh phải làm rõ mục tiêu cốt lõi ban đầu',
        ],
        correctIndex: 0,
        explanationVi:
          '"gives everyone a fresh perspective based on real feedback rather than guesswork".',
      },
      {
        id: 'ex1-r4',
        unitId: 'en-b1-u2',
        unitLabel: 'Unit 02 · Present Perfect',
        relatedVocabId: 'en_consistent',
        promptVi: 'Câu cuối đoạn 3 dùng Present Perfect ("have streamlined ... have consistently outperformed") nhằm nhấn mạnh điều gì?',
        options: [
          'Một xu hướng hiệu quả kéo dài suốt thập kỷ qua và vẫn còn đúng tới hiện tại',
          'Một sự kiện đơn lẻ xảy ra đúng một ngày cách đây mười năm',
          'Một kế hoạch giả định chưa từng được áp dụng trên thực tế',
          'Một thói quen tạm thời chỉ kéo dài trong tuần này',
        ],
        correctIndex: 0,
        explanationVi:
          '"Over the past decade" là cây cầu thời gian nối từ 10 năm trước tới tận hiện tại → chuẩn Present Perfect.',
      },
    ],
  },
  useOfEnglish: {
    introVi:
      '6 câu hỏi tổng hợp kiểm tra phản xạ Collocations, bẫy dịch Việt–Anh, trục thời gian và văn phong chuyên nghiệp từ cả 4 bài học.',
    questions: [
      {
        id: 'ex1-u1',
        unitId: 'en-b1-u1',
        unitLabel: 'Unit 01 · Collocations',
        relatedVocabId: 'en_make_decision',
        promptVi: 'Bắt lỗi dịch từng chữ Việt–Anh — câu nào dưới đây sử dụng ĐÚNG cụm Collocation chuẩn bản xứ?',
        options: [
          'Let us review the numbers before we make a decision.',
          'Let us review the numbers before we do a decision.',
          'Let us review the numbers before we give a decision.',
          'Let us review the numbers before we build a decision.',
        ],
        correctIndex: 0,
        explanationVi: 'Danh từ "decision" đi cố định với "make" (hoặc "reach"), không dùng "do / give".',
      },
      {
        id: 'ex1-u2',
        unitId: 'en-b1-u2',
        unitLabel: 'Unit 02 · Past vs Present Perfect',
        relatedVocabId: 'en_tradeoff',
        promptVi: 'Chọn câu ĐÚNG ngữ pháp trục thời gian:',
        options: [
          'We weighed the trade-offs last Tuesday and have already shared the memo.',
          'We have weighed the trade-offs last Tuesday and already shared the memo.',
          'We weigh the trade-offs last Tuesday and have already shared the memo.',
          'We have weighed the trade-offs last Tuesday and are sharing the memo yesterday.',
        ],
        correctIndex: 0,
        explanationVi:
          '"Last Tuesday" là mốc đã đóng kín → Past Simple ("weighed"); vế sau có "already" nhấn kết quả hiện hữu → Present Perfect ("have already shared").',
      },
      {
        id: 'ex1-u3',
        unitId: 'en-b2-u3',
        unitLabel: 'Unit 03 · Conditional',
        relatedVocabId: 'en_mitigate',
        promptVi: 'Điền dạng đúng cho câu điều kiện giả định (Type 2): "If we added an offline cache, it ___ the risk of dropped audio."',
        options: ['would mitigate', 'will mitigate', 'mitigates', 'has mitigated'],
        correctIndex: 0,
        explanationVi: 'Mệnh đề If dùng Past Simple ("added") → mệnh đề kết quả dùng "would + Verb" ("would mitigate").',
      },
      {
        id: 'ex1-u4',
        unitId: 'en-b1-u1',
        unitLabel: 'Unit 01 · Collocations',
        relatedVocabId: 'en_take_initiative',
        promptVi: 'Chọn cụm từ thay thế tự nhiên nhất cho câu dịch sát "She was very active to organize the workshop":',
        options: [
          'She took the initiative to organize the workshop.',
          'She made the initiative to organize the workshop.',
          'She did an active to organize the workshop.',
          'She brought the start to organize the workshop.',
        ],
        correctIndex: 0,
        explanationVi: '"Take the initiative to do sth" là cụm chuẩn bản xứ cho nghĩa chủ động khởi xướng.',
      },
      {
        id: 'ex1-u5',
        unitId: 'en-b2-u4',
        unitLabel: 'Unit 04 · Phản biện lịch sự',
        relatedVocabId: 'en_merit',
        promptVi: 'Chuyển câu phản biện cứng "Your plan has a big problem with cost" sang văn phong lịch sự B2:',
        options: [
          'I see real merit in your plan, with one caveat regarding the cost.',
          'Your plan is completely wrong because of the cost.',
          'In contrast, your plan costs too much money.',
          'Never mind your plan, the cost is impossible.',
        ],
        correctIndex: 0,
        explanationVi: 'Ghi nhận giá trị ("see real merit") rồi nêu lưu ý cụ thể ("with one caveat regarding...").',
      },
      {
        id: 'ex1-u6',
        unitId: 'en-b2-u3',
        unitLabel: 'Unit 03 · Gốc từ Latin',
        relatedVocabId: 'en_reversible',
        promptVi: 'Dựa vào gốc Latin "vers" (xoay, quay hướng) và tiền tố "re-" (trở lại), "reversible" mang nghĩa gì?',
        stimulusEn: 're- + vers + -ible',
        options: [
          'Có thể đảo ngược, quay lại điều chỉnh được',
          'Có thể nhìn xuyên thấu qua nhiều lớp',
          'Có thể nói trước kết quả tương lai',
          'Có thể xây dựng lại cơ sở hạ tầng',
        ],
        correctIndex: 0,
        explanationVi: 're- (lại) + vers (xoay) + -ible (có thể) = có thể đảo ngược lại.',
      },
    ],
  },
  speaking: {
    scenarioVi:
      'Đồng nghiệp đề xuất thêm 3 tính năng mới ngay trước ngày ra mắt sản phẩm. Hãy nói thành tiếng trong 60 giây để: (1) ghi nhận ý tưởng tốt, (2) nêu lưu ý về thời hạn/rủi ro, và (3) đề xuất phương án đánh đổi khả thi.',
    durationSec: 60,
    targetPhrases: [
      'I see real merit in...',
      'with one caveat',
      'weigh the trade-offs',
      'would remain feasible',
    ],
    modelAnswerEn:
      'I see real merit in adding those three features, and you raise a valid point about user convenience. With one caveat, though: teams tend to underestimate testing time right before a launch. If we weigh the trade-offs and ship just one core feature first, our deadline would remain feasible and we would mitigate the risk of bugs.',
    modelAnswerVi:
      'Tôi thấy việc thêm ba tính năng đó thực sự có giá trị, và bạn nêu ra một điểm rất xác đáng về sự tiện lợi cho người dùng. Tuy nhiên, có một lưu ý nhỏ: các nhóm thường đánh giá thấp thời gian kiểm thử ngay sát ngày ra mắt. Nếu ta cân nhắc đánh đổi và phát hành trước một tính năng cốt lõi, hạn chót sẽ vẫn khả thi và ta sẽ giảm thiểu được rủi ro phát sinh lỗi.',
    rubric: [
      {
        id: 'rub-1',
        labelVi: 'Đủ 3 ý mạch lạc',
        detailVi: 'Đã ghi nhận giá trị, nêu rõ lo ngại và đưa ra đề xuất cụ thể.',
      },
      {
        id: 'rub-2',
        labelVi: 'Dùng đúng Collocations mục tiêu',
        detailVi: 'Sử dụng tự nhiên ít nhất 2/4 cụm gợi ý mà không dịch từng chữ.',
      },
      {
        id: 'rub-3',
        labelVi: 'Đúng cấu trúc Giả định / Hedging',
        detailVi: 'Dùng "If + Past → would" hoặc "tend to / with one caveat" mềm mại.',
      },
      {
        id: 'rub-4',
        labelVi: 'Phát âm rõ âm cuối & nhịp trôi chảy',
        detailVi: 'Nói liền mạch trong ~45–60 giây, không nuốt phụ âm cuối (-t, -k, -s).',
      },
    ],
  },
};
