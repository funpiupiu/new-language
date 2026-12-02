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

export const ENGLISH_CHECKPOINT_EXAM_2: EnglishCheckpointExam = {
  id: 'en-checkpoint-2',
  code: 'CHECKPOINT EXAM #2 · CỔNG B1 (UNIT 05–08)',
  titleVi: 'Bài Thi Cổng Lên Trình B1 · Khoa học Đời sống & Giải thích',
  titleEn: 'B1 Gate Synthesis: Everyday Science, Cause–Effect & 60s Explanation',
  subtitleVi:
    'Bài thi tổng hợp toàn bộ Cụm #2 (Unit 05–08) & chuỗi bài đọc "10 Vạn Câu Hỏi Vì Sao" — kiểm tra khả năng nghe hiểu cơ chế khoa học, đọc hiểu, phản xạ ngữ pháp và giải thích mạch lạc.',
  coveredUnits: ['Unit 05', 'Unit 06', 'Unit 07', 'Unit 08'],
  estimatedMinutes: 15,
  passThresholdPercent: 80,
  listening: {
    contextVi:
      'Nghe đoạn trò chuyện tại triển lãm khoa học giữa Minh và Anna về hiện tượng cầu vồng, sấm sét và lý do bầu trời đổi màu lúc hoàng hôn.',
    scriptLines: [
      {
        speaker: 'MINH',
        text: 'Yesterday I was walking home after a storm when a bright rainbow appeared right over the park.',
      },
      {
        speaker: 'ANNA',
        text: 'Nice timing! Raindrops bend sunlight and split it into separate colors because each wavelength bends at a slightly different angle.',
      },
      {
        speaker: 'MINH',
        text: 'And earlier I saw lightning six seconds before hearing thunder, so the storm was about two kilometers away.',
      },
      {
        speaker: 'ANNA',
        text: 'Exactly. Contrary to popular belief, thunder is not clouds crashing together—it is superheated air expanding rapidly, which in turn creates a loud sound wave.',
      },
    ],
    fullTranscript:
      'MINH: Yesterday I was walking home after a storm when a bright rainbow appeared right over the park. ANNA: Nice timing! Raindrops bend sunlight and split it into separate colors because each wavelength bends at a slightly different angle. MINH: And earlier I saw lightning six seconds before hearing thunder, so the storm was about two kilometers away. ANNA: Exactly. Contrary to popular belief, thunder is not clouds crashing together—it is superheated air expanding rapidly, which in turn creates a loud sound wave.',
    questions: [
      {
        id: 'ex2-l1',
        unitId: 'en-a2-u5',
        unitLabel: 'Unit 05 · Vật lý ánh sáng',
        relatedVocabId: 'en_wavelength',
        promptVi: 'Theo Anna, vì sao giọt mưa có thể tách ánh sáng mặt trời thành các màu riêng biệt?',
        options: [
          'Vì mỗi bước sóng màu bị bẻ cong (khúc xạ) ở một góc hơi khác nhau',
          'Vì nước mưa tự phát ra ánh sáng bảy màu khi rơi',
          'Vì gió thổi tách từng tia nắng trong công viên',
        ],
        correctIndex: 0,
        explanationVi: 'Anna giải thích: "each wavelength bends at a slightly different angle".',
      },
      {
        id: 'ex2-l2',
        unitId: 'en-b1-u6',
        unitLabel: 'Unit 06 · Nghe số liệu & Thời tiết',
        relatedVocabId: 'en_predict',
        promptVi: 'Minh ước tính cơn giông cách bao xa khi đếm được 6 giây giữa tia chớp và tiếng sấm?',
        options: ['Khoảng 2 km', 'Khoảng 6 km', 'Khoảng 12 km'],
        correctIndex: 0,
        explanationVi: 'Âm thanh đi khoảng 1 km mỗi 3 giây → 6 giây tương đương khoảng 2 km.',
      },
      {
        id: 'ex2-l3',
        unitId: 'en-b1-u7',
        unitLabel: 'Unit 07 · Đính chính hiểu lầm',
        relatedVocabId: 'en_contrary_belief',
        promptVi: 'Tiếng sấm thực sự sinh ra từ cơ chế nào theo lời Anna?',
        options: [
          'Hai đám mây đặc va đập mạnh vào nhau',
          'Không khí bị tia sét nung nóng cực nhanh rồi giãn nở mạnh tạo ra sóng âm',
          'Giọt mưa rơi xuống mặt đất tạo tiếng vang',
        ],
        correctIndex: 1,
        explanationVi: 'Anna đính chính bằng "Contrary to popular belief": sấm là không khí bị nung siêu nóng giãn nở nhanh.',
      },
    ],
  },
  reading: {
    titleEn: 'Why Soap Beats Plain Water Against Grease and Viruses',
    titleVi: 'Vì sao xà phòng đánh bại nước thường trước dầu mỡ và virus',
    paragraphs: [
      'Water alone cannot remove cooking oil from your skin because water and oil molecules naturally repel one another. Soap bridges this gap with a two-sided molecule: one end attracts water while its long tail clings to grease.',
      'During twenty seconds of thorough lathering, soap tails wedge into grease droplets and also pry open the delicate fatty envelope around many viruses. In turn, tiny spheres called micelles trap the broken particles so running water rinses them away effortlessly.',
    ],
    questions: [
      {
        id: 'ex2-r1',
        unitId: 'en-a2-u5',
        unitLabel: 'Unit 05 · Đọc hiểu cơ chế',
        relatedVocabId: 'en_clarify',
        promptVi: 'Tại sao chỉ rửa tay bằng nước thường lại không sạch được dầu ăn?',
        options: [
          'Vì phân tử nước và phân tử dầu tự nhiên đẩy nhau',
          'Vì nước thường quá lạnh để chảy qua tay',
          'Vì dầu ăn bay hơi ngay lập tức khi gặp nước',
        ],
        correctIndex: 0,
        explanationVi: 'Đoạn 1 nêu rõ: "water and oil molecules naturally repel one another".',
      },
      {
        id: 'ex2-r2',
        unitId: 'en-b1-u6',
        unitLabel: 'Unit 06 · Nhân–Quả sinh hóa',
        relatedVocabId: 'en_in_turn',
        promptVi: 'Phần đuôi ưa dầu của xà phòng làm gì với các virus có vỏ bọc chất béo?',
        options: [
          'Đóng băng virus trong 20 giây',
          'Chêm vào phá vỡ lớp vỏ chất béo, rồi các hạt micelle bọc lại để nước cuốn trôi',
          'Biến virus thành phân tử nước sạch',
        ],
        correctIndex: 1,
        explanationVi: 'Đuôi xà phòng "pry open the delicate fatty envelope" và micelle giữ các mảnh vỡ để nước rửa trôi.',
      },
      {
        id: 'ex2-r3',
        unitId: 'en-b1-u8',
        unitLabel: 'Unit 08 · Tổng hợp ý chính',
        relatedVocabId: 'en_play_role',
        promptVi: 'Điều kiện thời gian nào trong bài giúp xà phòng phát huy tối đa hiệu quả?',
        options: ['Rửa kỹ tạo bọt trong khoảng 20 giây', 'Chỉ nhúng tay qua nước trong 2 giây', 'Ngâm tay trong dầu ăn trước'],
        correctIndex: 0,
        explanationVi: 'Bài đọc nhấn mạnh: "During twenty seconds of thorough lathering".',
      },
    ],
  },
  useOfEnglish: {
    introVi: 'Kiểm tra phản xạ ngữ pháp A2→B1: Hiện tại Đơn/Tiếp diễn, Quá khứ Tiếp diễn, So sánh chính xác và Collocations khoa học.',
    questions: [
      {
        id: 'ex2-u1',
        unitId: 'en-a2-u5',
        unitLabel: 'Unit 05 · Quy luật tự nhiên',
        relatedVocabId: 'en_evaporate',
        promptVi: 'Chọn dạng động từ đúng cho quy luật tự nhiên: "Liquid water ___ into vapor when heated."',
        options: ['evaporates', 'evaporate', 'is evaporate', 'evaporating'],
        correctIndex: 0,
        explanationVi: 'Quy luật tự nhiên + danh từ không đếm được "Liquid water" → Present Simple thêm -s: "evaporates".',
      },
      {
        id: 'ex2-u2',
        unitId: 'en-b1-u6',
        unitLabel: 'Unit 06 · Past Continuous vs Past Simple',
        relatedVocabId: 'en_trigger_reaction',
        promptVi: 'Hoàn thành câu: "While the scientist ___ the sample, a sudden spark triggered a reaction."',
        options: ['was measuring', 'measured', 'measures', 'is measuring'],
        correctIndex: 0,
        explanationVi: 'Hành động đang làm nền trong quá khứ bị cắt ngang bởi tia lửa bất ngờ → "was measuring".',
      },
      {
        id: 'ex2-u3',
        unitId: 'en-b1-u7',
        unitLabel: 'Unit 07 · So sánh chuẩn B1',
        relatedVocabId: 'en_in_contrast',
        promptVi: 'Chọn phương án ĐÚNG ngữ pháp: "Sound travels ___ in steel than in air."',
        options: ['far faster', 'very faster', 'more faster', 'much fast'],
        correctIndex: 0,
        explanationVi: 'Trước tính từ so sánh hơn "faster" dùng "far" hoặc "much", không dùng "very" hay "more".',
      },
      {
        id: 'ex2-u4',
        unitId: 'en-b1-u8',
        unitLabel: 'Unit 08 · Hedging & Giải thích',
        relatedVocabId: 'en_tend_to',
        promptVi: 'Điền cụm từ chuẩn: "Most liquids ___ shrink when they freeze; water, in contrast, expands."',
        options: ['tend to', 'tending', 'must to', 'are tend'],
        correctIndex: 0,
        explanationVi: 'Cấu trúc "tend to + V" diễn đạt xu hướng chung có ngoại lệ.',
      },
    ],
  },
  speaking: {
    scenarioVi:
      'Một người bạn nước ngoài hỏi: "Tại sao Trái Đất lại có 4 mùa — có phải vì mùa hè Trái Đất ở gần Mặt Trời hơn không?" Hãy dùng Khung 3 Câu để giải thích mạch lạc trong 60 giây.',
    durationSec: 60,
    targetPhrases: ['Contrary to popular belief', 'plays a much bigger role', 'in contrast', 'in turn'],
    modelAnswerEn:
      'Contrary to popular belief, summer does not happen because Earth moves closer to the Sun—in fact, Earth is slightly closer in January. Instead, Earth’s twenty-three-degree tilt plays a much bigger role. When our hemisphere tilts toward the Sun, sunlight hits more directly and days grow longer, which in turn creates warm summer weather; in contrast, tilting away six months later brings winter.',
    modelAnswerVi:
      'Trái với quan niệm phổ biến, mùa hè không xảy ra vì Trái Đất ở gần Mặt Trời hơn — thực tế tháng Một ta còn ở gần hơn một chút. Thay vào đó, độ nghiêng 23,5 độ của trục Trái Đất đóng vai trò lớn hơn nhiều. Khi bán cầu ta nghiêng về phía Mặt Trời, ánh nắng chiếu thẳng hơn và ban ngày dài hơn, điều đó lần lượt tạo nên mùa hè ấm áp; ngược lại, nghiêng ra xa sáu tháng sau mang tới mùa đông.',
    rubric: [
      {
        id: 'rub2-1',
        labelVi: 'Đúng Khung 3 Câu (Hook → Cơ chế → Kết quả)',
        detailVi: 'Bác bỏ hiểu lầm trước, nêu nguyên nhân độ nghiêng trục, rồi chốt hệ quả mùa hè/đông.',
      },
      {
        id: 'rub2-2',
        labelVi: 'Dùng đúng từ nối & Collocations',
        detailVi: 'Tích hợp tự nhiên ít nhất 2/4 cụm gợi ý (Contrary to popular belief, plays a role, in contrast, in turn).',
      },
      {
        id: 'rub2-3',
        labelVi: 'Chia đúng Hiện tại Đơn cho quy luật tự nhiên',
        detailVi: 'Không quên -s/-es ở động từ số ít (tilts, hits, creates, brings).',
      },
      {
        id: 'rub2-4',
        labelVi: 'Trôi chảy & rõ trọng âm',
        detailVi: 'Nói trọn vẹn trong 45–60 giây với tốc độ vừa phải, dễ hiểu.',
      },
    ],
  },
};

export const ENGLISH_CHECKPOINT_EXAM_3: EnglishCheckpointExam = {
  id: 'en-checkpoint-3',
  code: 'CHECKPOINT EXAM #3 · CỔNG B2 (UNIT 09–12)',
  titleVi: 'Bài Thi Cổng Lên Trình B2 · Đọc Luận & Tư Duy Hệ Thống',
  titleEn: 'B2 Gate Synthesis: Passive Voice, Reduced Clauses & 90s Synthesis',
  subtitleVi:
    'Bài thi tổng hợp toàn bộ Cụm #3 (Unit 09–12) & 15 bài đọc Khoa học B1+–B2 — kiểm tra năng lực nghe tốc độ tự nhiên, đọc luận khoa học B2, câu bị động/rút gọn và trình bày 90 giây.',
  coveredUnits: ['Unit 09', 'Unit 10', 'Unit 11', 'Unit 12'],
  estimatedMinutes: 18,
  passThresholdPercent: 80,
  listening: {
    contextVi:
      'Nghe cuộc trao đổi giữa Dr. Lan và Minh về nhịp sinh học, thời gian bán thải của caffeine và cách tối ưu trí nhớ dài hạn bằng Active Recall.',
    scriptLines: [
      {
        speaker: 'DR. LAN',
        text: 'Many professionals drink espresso at four p.m. and assume it has no effect because they still fall asleep at eleven.',
      },
      {
        speaker: 'MINH',
        text: 'Yet caffeine has a half-life of roughly six hours, so half of that cup is still circulating in the bloodstream at ten p.m.',
      },
      {
        speaker: 'DR. LAN',
        text: 'Exactly. Consequently, restorative deep sleep is quietly reduced by up to twenty percent—whereas setting a cutoff eight hours before bed protects overnight memory consolidation.',
      },
      {
        speaker: 'MINH',
        text: 'And when you combine deep sleep with brief self-testing instead of passive re-reading, vocabulary retrieved under effort is encoded far more durably.',
      },
    ],
    fullTranscript:
      'DR. LAN: Many professionals drink espresso at four p.m. and assume it has no effect because they still fall asleep at eleven. MINH: Yet caffeine has a half-life of roughly six hours, so half of that cup is still circulating in the bloodstream at ten p.m. DR. LAN: Exactly. Consequently, restorative deep sleep is quietly reduced by up to twenty percent—whereas setting a cutoff eight hours before bed protects overnight memory consolidation. MINH: And when you combine deep sleep with brief self-testing instead of passive re-reading, vocabulary retrieved under effort is encoded far more durably.',
    questions: [
      {
        id: 'ex3-l1',
        unitId: 'en-b2-u9',
        unitLabel: 'Unit 09 · Nghe hiểu Dược lý',
        relatedVocabId: 'en_receptor',
        promptVi: 'Theo Dr. Lan, ly espresso uống lúc 4 giờ chiều ảnh hưởng gì dù bạn vẫn ngủ lúc 11 giờ đêm?',
        options: [
          'Âm thầm cắt giảm tới 20% giấc ngủ sâu phục hồi',
          'Giúp giấc ngủ sâu tăng thêm 20%',
          'Làm mất hoàn toàn giấc mơ REM',
        ],
        correctIndex: 0,
        explanationVi: 'Dr. Lan nói rõ: "restorative deep sleep is quietly reduced by up to twenty percent".',
      },
      {
        id: 'ex3-l2',
        unitId: 'en-b2-u11',
        unitLabel: 'Unit 11 · Khuyến nghị thực tế',
        relatedVocabId: 'en_mitigate',
        promptVi: 'Mốc ngừng uống caffeine được khuyến nghị trước giờ đi ngủ là bao lâu?',
        options: ['Khoảng 8 tiếng trước khi ngủ', 'Khoảng 1 tiếng trước khi ngủ', 'Ngay trước khi lên giường'],
        correctIndex: 0,
        explanationVi: 'Dr. Lan khuyến nghị: "setting a cutoff eight hours before bed".',
      },
      {
        id: 'ex3-l3',
        unitId: 'en-b2-u12',
        unitLabel: 'Unit 12 · Khoa học Trí nhớ',
        relatedVocabId: 'en_encode',
        promptVi: 'Theo Minh, kết hợp giấc ngủ sâu với phương pháp nào giúp mã hóa từ vựng bền vững hơn hẳn?',
        options: [
          'Tự kiểm tra ngắn (self-testing / truy xuất chủ động) thay vì đọc lại thụ động',
          'Tô màu ghi chú 5 lần trước khi ngủ',
          'Học liên tục không cần ngủ',
        ],
        correctIndex: 0,
        explanationVi: 'Minh nhấn mạnh: "brief self-testing instead of passive re-reading".',
      },
    ],
  },
  reading: {
    titleEn: 'How Early-Warning Networks Outrace Destructive Earthquake Waves',
    titleVi: 'Hệ thống cảnh báo sớm chạy đua với sóng động đất bằng cách nào',
    paragraphs: [
      'Where tectonic plates lock along a fault line, accumulated stress bends solid rock until it snaps violently. That rupture releases two primary seismic waves: fast P-waves race outward first with a brief jolt, whereas slower side-to-side S-waves follow seconds later and cause most structural damage.',
      'Modern early-warning networks use sensors buried near major faults to detect P-waves instantly. Because electronic signals travel far faster than seismic waves, alerts transmitted to nearby cities can automatically halt high-speed trains and warn residents precious seconds before heavy S-wave shaking arrives.',
    ],
    questions: [
      {
        id: 'ex3-r1',
        unitId: 'en-b2-u11',
        unitLabel: 'Unit 11 · Đối chiếu Sóng P vs S',
        relatedVocabId: 'en_in_contrast',
        promptVi: 'Sự khác biệt chính giữa sóng P và sóng S trong một trận động đất là gì?',
        options: [
          'Sóng P nhanh hơn tới trước với cú giật nhẹ, còn sóng S chậm hơn tới sau nhưng gây phần lớn hư hại',
          'Sóng S nhanh hơn sóng P nhưng không gây hư hại',
          'Cả hai sóng tới cùng một thời điểm',
        ],
        correctIndex: 0,
        explanationVi: 'Đoạn 1 đối chiếu bằng "whereas": fast P-waves arrive first with a brief jolt, whereas slower S-waves cause most damage.',
      },
      {
        id: 'ex3-r2',
        unitId: 'en-b2-u10',
        unitLabel: 'Unit 10 · Đọc hiểu Mệnh đề Rút gọn',
        relatedVocabId: 'en_structure',
        promptVi: 'Trong câu "alerts transmitted to nearby cities can automatically halt high-speed trains", cụm "transmitted to nearby cities" có vai trò gì?',
        options: [
          'Mệnh đề quan hệ rút gọn bị động bổ nghĩa cho "alerts" (các cảnh báo được truyền tới thành phố gần đó)',
          'Động từ chính của cả câu',
          'Trạng ngữ chỉ thời gian',
        ],
        correctIndex: 0,
        explanationVi: '"alerts [that are] transmitted to nearby cities" là rút gọn bị động (V3); động từ chính là "can halt".',
      },
      {
        id: 'ex3-r3',
        unitId: 'en-b2-u12',
        unitLabel: 'Unit 12 · Ứng dụng Hệ thống',
        relatedVocabId: 'en_mitigate',
        promptVi: 'Vì sao tín hiệu cảnh báo có thể tới thành phố trước khi rung chấn mạnh ập đến?',
        options: [
          'Vì tín hiệu điện tử truyền nhanh hơn rất nhiều so với sóng địa chấn S',
          'Vì sóng S không truyền qua được thành phố',
          'Vì tàu cao tốc tự phát ra sóng P',
        ],
        correctIndex: 0,
        explanationVi: 'Đoạn 2 nêu rõ: "Because electronic signals travel far faster than seismic waves".',
      },
    ],
  },
  useOfEnglish: {
    introVi: 'Kiểm tra phản xạ chuẩn B2: Câu Bị động khoa học, Rút gọn Mệnh đề Quan hệ và Ma trận Từ nối (whereas / consequently / nevertheless).',
    questions: [
      {
        id: 'ex3-u1',
        unitId: 'en-b2-u9',
        unitLabel: 'Unit 09 · Bị động Khoa học',
        relatedVocabId: 'en_encode',
        promptVi: 'Chọn dạng đúng: "During REM sleep, emotional memories ___ without intense stress chemicals."',
        options: ['are replayed', 'replay', 'replaying', 'is replayed'],
        correctIndex: 0,
        explanationVi: 'Chủ ngữ số nhiều "emotional memories" chịu tác động → Present Simple Passive "are replayed".',
      },
      {
        id: 'ex3-u2',
        unitId: 'en-b2-u10',
        unitLabel: 'Unit 10 · Rút gọn Bị động (V3)',
        relatedVocabId: 'en_structure',
        promptVi: 'Rút gọn chuẩn xác: "Infrared heat ___ by greenhouse gases warms Earth’s surface."',
        options: ['absorbed', 'absorbing', 'absorb', 'is absorb'],
        correctIndex: 0,
        explanationVi: 'Nhiệt hồng ngoại được hấp thụ (bị động) → rút gọn V3: "absorbed by greenhouse gases".',
      },
      {
        id: 'ex3-u3',
        unitId: 'en-b2-u11',
        unitLabel: 'Unit 11 · Từ nối Đối lập',
        relatedVocabId: 'en_in_contrast',
        promptVi: 'Điền từ nối đúng: "Incandescent bulbs waste 90% of energy as heat, ___ fireflies achieve nearly 100% light efficiency."',
        options: ['whereas', 'consequently', 'therefore', 'moreover'],
        correctIndex: 0,
        explanationVi: 'So sánh đối lập hai đối tượng trong cùng câu → "whereas".',
      },
      {
        id: 'ex3-u4',
        unitId: 'en-b2-u11',
        unitLabel: 'Unit 11 · Từ nối Nhượng bộ',
        relatedVocabId: 'en_nevertheless',
        promptVi: 'Điền trạng từ nối phù hợp: "No light escapes a black hole. ___, astronomers still measure its mass accurately."',
        options: ['Nevertheless', 'Consequently', 'Whereas', 'Because'],
        correctIndex: 0,
        explanationVi: 'Nhượng bộ trái kỳ vọng đứng đầu câu mới + dấu phẩy → "Nevertheless,". ',
      },
    ],
  },
  speaking: {
    scenarioVi:
      'Trình bày trong 90 giây giải thích cho đồng nghiệp: "Vì sao tự kiểm tra (Active Recall) hiệu quả hơn đọc lại ghi chú, và giấc ngủ đóng vai trò gì trong quá trình đó?"',
    durationSec: 90,
    targetPhrases: ['whereas', 'Consequently', 'Nevertheless', 'are encoded'],
    modelAnswerEn:
      'Many learners highlight notes repeatedly because it feels comfortable, whereas active self-testing feels noticeably harder at first. Nevertheless, credible research shows that recognizing a sentence on paper creates an illusion of competence. When you close the book and retrieve an idea from memory, neural pathways are strengthened and memories are encoded far more durably. Consequently, pairing spaced quizzes with seven to eight hours of deep sleep gives you far stronger long-term retention in less study time.',
    modelAnswerVi:
      'Nhiều người học tô đậm ghi chú nhiều lần vì thấy dễ chịu, trong khi tự kiểm tra chủ động ban đầu có cảm giác khó hơn hẳn. Dẫu vậy, các nghiên cứu đáng tin cậy chỉ ra rằng chỉ nhận diện câu chữ trên giấy tạo ra ảo giác thành thạo. Khi bạn gấp sách lại và tự truy xuất ý tưởng từ trí nhớ, đường dẫn thần kinh được củng cố và ký ức được mã hóa bền vững hơn nhiều. Hệ quả là kết hợp bài kiểm tra giãn cách với 7–8 tiếng ngủ sâu mang lại khả năng nhớ dài hạn vượt trội với ít thời gian học hơn.',
    rubric: [
      {
        id: 'rub3-1',
        labelVi: 'Đủ cấu trúc tổng hợp B2 (90 giây)',
        detailVi: 'Mở đầu bằng đối chiếu (Myth/Contrast), giải thích cơ chế khoa học, chốt ứng dụng thực tế.',
      },
      {
        id: 'rub3-2',
        labelVi: 'Dùng đúng Discourse Markers B2',
        detailVi: 'Sử dụng mượt ít nhất 2 từ nối: whereas, consequently, nevertheless.',
      },
      {
        id: 'rub3-3',
        labelVi: 'Có ít nhất 1 Câu Bị động hoặc Rút gọn',
        detailVi: 'Dùng tự nhiên dạng "are encoded / are strengthened / retrieved from memory".',
      },
      {
        id: 'rub3-4',
        labelVi: 'Nhịp điệu Connected Speech tự nhiên',
        detailVi: 'Nhấn trọng âm từ khóa, lướt nhẹ từ chức năng (Schwa) và nói liền mạch.',
      },
    ],
  },
};

export const ENGLISH_CHECKPOINT_EXAMS: EnglishCheckpointExam[] = [
  ENGLISH_CHECKPOINT_EXAM_1,
  ENGLISH_CHECKPOINT_EXAM_2,
  ENGLISH_CHECKPOINT_EXAM_3,
];
